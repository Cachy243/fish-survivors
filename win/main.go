package main

import (
	"embed"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

//go:embed app
var files embed.FS

var (
	user32       = syscall.NewLazyDLL("user32.dll")
	getLong      = user32.NewProc("GetWindowLongPtrW")
	setLong      = user32.NewProc("SetWindowLongPtrW")
	setPos       = user32.NewProc("SetWindowPos")
	getRect      = user32.NewProc("GetWindowRect")
	monFrom      = user32.NewProc("MonitorFromWindow")
	monInfo      = user32.NewProc("GetMonitorInfoW")
	msgBox       = user32.NewProc("MessageBoxW")
	showWindow   = user32.NewProc("ShowWindow")
	shellExecute = syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
)

type rect struct{ L, T, R, B int32 }
type monitorInfo struct {
	Size      uint32
	Mon, Work rect
	Flags     uint32
}

func u(s string) uintptr { p, _ := syscall.UTF16PtrFromString(s); return uintptr(unsafe.Pointer(p)) }

func main() {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base, _ = os.UserHomeDir()
	}
	dir := filepath.Join(base, "FishSurvivors")
	os.MkdirAll(dir, 0o755)
	saveFile := filepath.Join(dir, "partida.json")

	sub, _ := fs.Sub(files, "app")
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		msgBox.Call(0, u("No se pudo iniciar el juego: "+err.Error()), u("Fish Survivors"), 0x10)
		return
	}
	fsrv := http.FileServer(http.FS(sub))
	go http.Serve(ln, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		fsrv.ServeHTTP(w, r)
	}))

	w := webview2.NewWithOptions(webview2.WebViewOptions{
		AutoFocus: true,
		DataPath:  filepath.Join(dir, "WebView2"),
		WindowOptions: webview2.WindowOptions{
			Title: "Fish Survivors", Width: 1280, Height: 720, IconId: 1, Center: true,
		},
	})
	if w == nil {
		r, _, _ := msgBox.Call(0, u("Falta un componente gratis de Microsoft (WebView2). ¿Abrir la página para instalarlo?"), u("Fish Survivors"), 0x34)
		if r == 6 {
			shellExecute.Call(0, u("open"), u("https://go.microsoft.com/fwlink/p/?LinkId=2124703"), 0, 0, 1)
		}
		return
	}
	defer w.Destroy()
	hwnd := uintptr(w.Window())
	const gwlStyle = ^uintptr(15) // -16
	const overlapped = 0x00CF0000
	full := false
	var old rect
	toggle := func() {
		st, _, _ := getLong.Call(hwnd, gwlStyle)
		if !full {
			getRect.Call(hwnd, uintptr(unsafe.Pointer(&old)))
			mi := monitorInfo{}
			mi.Size = uint32(unsafe.Sizeof(mi))
			m, _, _ := monFrom.Call(hwnd, 2)
			monInfo.Call(m, uintptr(unsafe.Pointer(&mi)))
			setLong.Call(hwnd, gwlStyle, st&^uintptr(overlapped))
			setPos.Call(hwnd, 0, uintptr(mi.Mon.L), uintptr(mi.Mon.T), uintptr(mi.Mon.R-mi.Mon.L), uintptr(mi.Mon.B-mi.Mon.T), 0x0064)
		} else {
			setLong.Call(hwnd, gwlStyle, st|overlapped)
			setPos.Call(hwnd, 0, uintptr(old.L), uintptr(old.T), uintptr(old.R-old.L), uintptr(old.B-old.T), 0x0064)
		}
		full = !full
	}
	w.Bind("nFull", func() { w.Dispatch(toggle) })
	w.Bind("nQuit", func() { w.Dispatch(w.Terminate) })
	w.Bind("nLoad", func() string {
		for _, f := range []string{saveFile, saveFile + ".bak"} {
			if b, e := os.ReadFile(f); e == nil && len(b) > 1 && b[len(b)-1] == '}' {
				return string(b)
			}
		}
		return ""
	})
	w.Bind("nSave", func(s string) error {
		tmp := saveFile + ".tmp"
		if e := os.WriteFile(tmp, []byte(s), 0o644); e != nil {
			return e
		}
		os.Remove(saveFile + ".bak")
		os.Rename(saveFile, saveFile+".bak")
		return os.Rename(tmp, saveFile)
	})
	up := newUpdater(repo)
	go up.check()
	w.Bind("nUpd", func() status { return up.get() })
	w.Bind("nUpdGo", func() {
		up.start(func(exe string) {
			c := exec.Command(exe)
			c.Dir = filepath.Dir(exe)
			if e := c.Start(); e != nil {
				up.set(func(s *status) { s.St, s.Err = "error", "Ya se actualizó. Cierra el juego y ábrelo otra vez." })
				return
			}
			w.Dispatch(w.Terminate)
		})
	})
	w.Navigate("http://" + ln.Addr().String() + "/")
	w.Run()
}
