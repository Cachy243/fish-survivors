package main

import (
	"crypto/rand"
	"embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"
)

//go:embed app
var files embed.FS

// ventana es el programa con la ventana propia. Lo instala el .deb y no cambia al actualizar
const ventana = "/opt/fish-survivors/ventana/fish-survivors"

// window abre el juego en su propia ventana. done se llama al cerrarla.
// Devuelve false si no está instalada o si falla nada más abrir.
func window(url, dir string, done func()) bool {
	c := exec.Command(ventana, url)
	c.Env = append(os.Environ(), "FS_DIR="+dir)
	if c.Start() != nil {
		return false
	}
	end := make(chan error, 1)
	go func() { end <- c.Wait() }()
	select {
	case e := <-end:
		if e != nil {
			return false
		}
		done()
	case <-time.After(5 * time.Second):
		go func() { <-end; done() }()
	}
	return true
}

func open(url, dir string) bool {
	args := []string{"--app=" + url, "--user-data-dir=" + filepath.Join(dir, "navegador"), "--window-size=1280,720", "--no-first-run", "--disable-features=Translate", "--no-default-browser-check", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"}
	for _, b := range []string{"brave-browser", "brave", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "vivaldi"} {
		if p, e := exec.LookPath(b); e == nil {
			// los navegadores snap no pueden escribir en carpetas ocultas
			if r, _ := filepath.EvalSymlinks(p); strings.Contains(p, "/snap/") || strings.HasSuffix(r, "/snap") {
				continue
			}
			if exec.Command(p, args...).Start() == nil {
				return true
			}
		}
	}
	for _, b := range []string{"xdg-open", "firefox", "sensible-browser"} {
		if p, e := exec.LookPath(b); e == nil && exec.Command(p, url).Start() == nil {
			return true
		}
	}
	return false
}

// local es la copia actualizada, en la carpeta del usuario: /opt no se puede escribir sin contraseña
func local(dir string) string { return filepath.Join(dir, "version", "fish-survivors") }

// delegate abre la copia actualizada si es más nueva que esta
func delegate(dir string) {
	p := local(dir)
	if self, _ := os.Executable(); self == p {
		return
	}
	out, e := exec.Command(p, "--version").Output()
	if e != nil || !newer(strings.TrimSpace(string(out)), version) {
		return
	}
	syscall.Exec(p, append([]string{p}, os.Args[1:]...), os.Environ())
}

func main() {
	if len(os.Args) > 1 && os.Args[1] == "--version" {
		fmt.Println(version)
		return
	}
	base, err := os.UserConfigDir()
	if err != nil {
		base = "."
	}
	dir := filepath.Join(base, "fish-survivors")
	os.MkdirAll(filepath.Join(dir, "version"), 0o755)
	delegate(dir)
	save := filepath.Join(dir, "partida.json")
	rb := make([]byte, 16)
	rand.Read(rb)
	key := hex.EncodeToString(rb)
	addr := "127.0.0.1:0"
	// tras actualizar, la versión nueva sigue en la misma ventana: misma dirección y clave
	a, k := os.Getenv("FS_ADDR"), os.Getenv("FS_KEY")
	again := a != "" && k != ""
	if again {
		addr, key = a, k
	}
	os.Unsetenv("FS_ADDR")
	os.Unsetenv("FS_KEY")
	ln, err := net.Listen("tcp", addr)
	for i := 0; again && err != nil && i < 50; i++ { // la versión anterior puede tardar en soltar el puerto
		time.Sleep(100 * time.Millisecond)
		ln, err = net.Listen("tcp", addr)
	}
	if err != nil {
		fmt.Println("No se pudo iniciar el juego:", err)
		os.Exit(1)
	}
	host := ln.Addr().String()
	var mu sync.Mutex
	n, last := 0, time.Now().Add(10*time.Minute) // en una PC lenta el navegador puede tardar varios minutos en abrir
	sub, _ := fs.Sub(files, "app")
	fsrv := http.FileServer(http.FS(sub))
	mux := http.NewServeMux()
	ok := func(w http.ResponseWriter, r *http.Request) bool {
		if r.URL.Query().Get("k") != key {
			http.Error(w, "no", 403)
			return false
		}
		return true
	}
	mux.HandleFunc("/load", func(w http.ResponseWriter, r *http.Request) {
		if !ok(w, r) {
			return
		}
		for _, f := range []string{save, save + ".bak"} {
			if b, e := os.ReadFile(f); e == nil && json.Valid(b) {
				w.Write(b)
				return
			}
		}
	})
	mux.HandleFunc("/save", func(w http.ResponseWriter, r *http.Request) {
		if !ok(w, r) || r.Method != "POST" {
			return
		}
		b, e := io.ReadAll(io.LimitReader(r.Body, 1<<20))
		if e != nil || !json.Valid(b) {
			http.Error(w, "mal", 400)
			return
		}
		mu.Lock()
		defer mu.Unlock()
		if os.WriteFile(save+".tmp", b, 0o644) == nil {
			os.Rename(save, save+".bak")
			os.Rename(save+".tmp", save)
		}
	})
	up := newUpdater(repo)
	if b := os.Getenv("FS_REPO"); b != "" { // solo para pruebas
		up.base = b
	}
	up.exe = local(dir)
	go up.check()
	mux.HandleFunc("/upd", func(w http.ResponseWriter, r *http.Request) {
		if ok(w, r) {
			json.NewEncoder(w).Encode(up.get())
		}
	})
	mux.HandleFunc("/updgo", func(w http.ResponseWriter, r *http.Request) {
		if !ok(w, r) || r.Method != "POST" {
			return
		}
		up.start(func(exe string) {
			time.Sleep(900 * time.Millisecond) // que la página alcance a ver "listo"
			c := exec.Command(exe)
			c.Env = append(os.Environ(), "FS_ADDR="+host, "FS_KEY="+key)
			ln.Close()
			if c.Start() == nil {
				os.Exit(0)
			}
		})
	})
	mux.HandleFunc("/alive", func(w http.ResponseWriter, r *http.Request) {
		if !ok(w, r) {
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		fmt.Fprint(w, ": hola\n\n")
		w.(http.Flusher).Flush()
		mu.Lock()
		n++
		mu.Unlock()
		<-r.Context().Done()
		mu.Lock()
		n--
		last = time.Now().Add(15 * time.Second)
		mu.Unlock()
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if r.URL.Path == "/" {
			// al recargar, la página tarda en volver a conectarse: se le da un minuto
			mu.Lock()
			if t := time.Now().Add(time.Minute); t.After(last) {
				last = t
			}
			mu.Unlock()
			b, _ := fs.ReadFile(sub, "index.html")
			js := `<script>(()=>{const k=new URLSearchParams(location.search).get('k')||'';new EventSource('/alive?k='+k);let q=Promise.resolve();window.nLoad=()=>fetch('/load?k='+k).then(r=>r.ok?r.text():'');window.nSave=s=>q=q.then(()=>fetch('/save?k='+k,{method:'POST',body:s,keepalive:true})).catch(()=>{});let z=0;window.nUpd=()=>fetch('/upd?k='+k).then(r=>r.json()).then(q=>{if(q.st==='listo'&&!z){z=1;setTimeout(()=>{const t=()=>fetch('/upd?k='+k).then(r=>r.json()).then(n=>{if(n.now!==q.now)location.reload();else setTimeout(t,400)}).catch(()=>setTimeout(t,400));t()},1500)}return q});window.nUpdGo=()=>fetch('/updgo?k='+k,{method:'POST'})})()</script>`
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, strings.Replace(string(b), `<script src="game.js">`, js+`<script src="game.js">`, 1))
			return
		}
		fsrv.ServeHTTP(w, r)
	})
	go http.Serve(ln, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != host {
			http.Error(w, "no", 403)
			return
		}
		mux.ServeHTTP(w, r)
	}))
	url := "http://" + host + "/?k=" + key
	fmt.Println("Fish Survivors está abierto en:", url)
	if !again && os.Getenv("FS_NOOPEN") == "" && !window(url, dir, func() {
		mu.Lock()
		last = time.Now().Add(2 * time.Second)
		mu.Unlock()
	}) && !open(url, dir) {
		fmt.Println("Abre esa dirección en tu navegador.")
	}
	for {
		time.Sleep(time.Second)
		mu.Lock()
		end := n == 0 && time.Now().After(last)
		mu.Unlock()
		if end {
			return
		}
	}
}
