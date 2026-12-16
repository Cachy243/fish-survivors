package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

// version la pone la compilación (-X main.version=...)
var version = "0.0.0"

const repo = "https://github.com/Cachy243/fish-survivors/releases"
const maxExe = 200 << 20

// asset es el archivo que se descarga en cada sistema
var asset = map[string]string{"windows": "FishSurvivors.exe", "linux": "FishSurvivors-linux"}[runtime.GOOS]

type manifest struct {
	Version string `json:"version"`
	Sha256  string `json:"sha256"`
	Size    int64  `json:"size"`
	Notas   string `json:"notas"`
	Linux   *file  `json:"linux,omitempty"`
}

type file struct {
	Sha256 string `json:"sha256"`
	Size   int64  `json:"size"`
}

type status struct {
	Now   string  `json:"now"`   // versión instalada
	St    string  `json:"st"`    // busca, no, hay, baja, listo, error
	V     string  `json:"v"`     // versión nueva
	Notas string  `json:"notas"` // novedades
	Mb    float64 `json:"mb"`
	P     float64 `json:"p"` // progreso 0..1
	Err   string  `json:"err"`
}

type updater struct {
	mu   sync.Mutex
	s    status
	m    manifest
	base string
	exe  string
}

func newUpdater(base string) *updater {
	exe, _ := os.Executable()
	return &updater{base: base, exe: exe, s: status{Now: version, St: "busca"}}
}

func (u *updater) get() status { u.mu.Lock(); defer u.mu.Unlock(); return u.s }
func (u *updater) set(f func(*status)) {
	u.mu.Lock()
	f(&u.s)
	u.mu.Unlock()
}

func parse(v string) ([3]int, bool) {
	var r [3]int
	p := strings.Split(strings.TrimPrefix(strings.TrimSpace(v), "v"), ".")
	if len(p) != 3 {
		return r, false
	}
	for i, x := range p {
		n, e := strconv.Atoi(x)
		if e != nil || n < 0 {
			return r, false
		}
		r[i] = n
	}
	return r, true
}

func newer(a, b string) bool {
	x, ok := parse(a)
	y, ok2 := parse(b)
	if !ok || !ok2 {
		return false
	}
	for i := range x {
		if x[i] != y[i] {
			return x[i] > y[i]
		}
	}
	return false
}

// check pregunta cuál es la última versión; sin internet no pasa nada
func (u *updater) check() {
	os.Remove(u.exe + ".nuevo")
	go func() { // el juego anterior puede tardar un momento en cerrarse
		for i := 0; i < 10; i++ {
			if e := os.Remove(u.exe + ".viejo"); e == nil || os.IsNotExist(e) {
				return
			}
			time.Sleep(2 * time.Second)
		}
	}()
	c := http.Client{Timeout: 15 * time.Second}
	r, e := c.Get(u.base + "/latest/download/version.json")
	var m manifest
	if e == nil {
		defer r.Body.Close()
		if r.StatusCode != 200 {
			e = errors.New(r.Status)
		} else {
			e = json.NewDecoder(io.LimitReader(r.Body, 1<<16)).Decode(&m)
		}
	}
	if runtime.GOOS == "linux" { // los datos de arriba son los de Windows
		m.Sha256, m.Size = "", 0
		if m.Linux != nil {
			m.Sha256, m.Size = m.Linux.Sha256, m.Linux.Size
		}
	}
	if e != nil || len(m.Sha256) != 64 || m.Size <= 0 || m.Size > maxExe || !newer(m.Version, version) {
		u.set(func(s *status) { s.St = "no" })
		return
	}
	u.mu.Lock()
	u.m = m
	u.s.St, u.s.V, u.s.Notas, u.s.Mb = "hay", m.Version, m.Notas, float64(m.Size)/1e6
	u.mu.Unlock()
}

type counter struct {
	u *updater
	n int64
}

func (c *counter) Write(b []byte) (int, error) {
	c.n += int64(len(b))
	c.u.set(func(s *status) { s.P = float64(c.n) / float64(c.u.m.Size) })
	return len(b), nil
}

// apply descarga la versión nueva, la comprueba y la pone en lugar de la actual
func (u *updater) apply() error {
	m := u.m
	r, e := (&http.Client{Timeout: 15 * time.Minute}).Get(fmt.Sprintf("%s/download/v%s/%s", u.base, m.Version, asset))
	if e != nil {
		return errors.New("No hay conexión. Inténtalo otra vez.")
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return errors.New("GitHub no respondió bien (" + r.Status + ").")
	}
	tmp, old := u.exe+".nuevo", u.exe+".viejo"
	f, e := os.OpenFile(tmp, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o755)
	if e != nil {
		return errors.New("No puedo escribir en esta carpeta. Mueve el juego a otra, como Documentos.")
	}
	h := sha256.New()
	n, e := io.Copy(io.MultiWriter(f, h, &counter{u: u}), io.LimitReader(r.Body, maxExe))
	if e2 := f.Close(); e == nil {
		e = e2
	}
	if e != nil || n != m.Size || !strings.EqualFold(hex.EncodeToString(h.Sum(nil)), m.Sha256) {
		os.Remove(tmp)
		return errors.New("La descarga llegó incompleta. Inténtalo otra vez.")
	}
	os.Remove(old)
	// en Linux la primera actualización crea el archivo: puede no haber uno anterior
	if e = os.Rename(u.exe, old); e != nil && !os.IsNotExist(e) {
		os.Remove(tmp)
		return errors.New("No se pudo cambiar el archivo: " + e.Error())
	}
	if e = os.Rename(tmp, u.exe); e != nil {
		os.Rename(old, u.exe) // se deja todo como estaba
		return errors.New("No se pudo cambiar el archivo: " + e.Error())
	}
	return nil
}

func (u *updater) start(done func(exe string)) {
	u.mu.Lock()
	ok := u.s.St == "hay" || (u.s.St == "error" && u.m.Version != "")
	if ok {
		u.s.St, u.s.P, u.s.Err = "baja", 0, ""
	}
	u.mu.Unlock()
	if !ok {
		return
	}
	go func() {
		if e := u.apply(); e != nil {
			u.set(func(s *status) { s.St, s.Err = "error", e.Error() })
			return
		}
		u.set(func(s *status) { s.St, s.P = "listo", 1 })
		done(u.exe)
	}()
}
