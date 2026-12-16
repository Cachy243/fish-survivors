package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestNewer(t *testing.T) {
	for _, c := range []struct {
		a, b string
		w    bool
	}{{"1.2.0", "1.1.9", true}, {"1.10.0", "1.9.0", true}, {"1.2.0", "1.2.0", false}, {"1.1.0", "1.2.0", false}, {"v2.0.0", "1.9.9", true}, {"x", "1.0.0", false}, {"1.2", "1.0.0", false}} {
		if newer(c.a, c.b) != c.w {
			t.Error(c)
		}
	}
}

func try(t *testing.T, bad bool, code int) (*updater, string) {
	neu := strings.Repeat("nuevo", 1000)
	h := sha256.Sum256([]byte(neu))
	mux := http.NewServeMux()
	mux.HandleFunc("/latest/download/version.json", func(w http.ResponseWriter, r *http.Request) {
		json.NewEncoder(w).Encode(manifest{"9.0.0", hex.EncodeToString(h[:]), int64(len(neu)), "hola"})
	})
	mux.HandleFunc("/download/v9.0.0/FishSurvivors.exe", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(code)
		if bad {
			neu = "x" + neu[1:]
		}
		w.Write([]byte(neu))
	})
	s := httptest.NewServer(mux)
	t.Cleanup(s.Close)
	version = "1.0.0"
	exe := filepath.Join(t.TempDir(), "Mi juego.exe")
	os.WriteFile(exe, []byte("actual"), 0o755)
	u := newUpdater(s.URL)
	u.exe = exe
	u.check()
	if u.get().St != "hay" || u.get().Notas != "hola" {
		t.Fatal(u.get())
	}
	got := make(chan string, 1)
	u.start(func(e string) { got <- e })
	for i := 0; i < 200 && u.get().St == "baja"; i++ {
		time.Sleep(10 * time.Millisecond)
	}
	b, _ := os.ReadFile(exe)
	return u, string(b)
}

func TestApply(t *testing.T) {
	u, b := try(t, false, 200)
	if u.get().St != "listo" || !strings.HasPrefix(b, "nuevonuevo") {
		t.Fatal(u.get(), b[:10])
	}
}
func TestCorrupto(t *testing.T) {
	u, b := try(t, true, 200)
	if u.get().St != "error" || b != "actual" {
		t.Fatal(u.get(), b)
	}
	if _, e := os.Stat(u.exe + ".nuevo"); e == nil {
		t.Fatal("quedó basura")
	}
}
func TestCaido(t *testing.T) {
	u, b := try(t, false, 500)
	if u.get().St != "error" || b != "actual" {
		t.Fatal(u.get(), b)
	}
}
func TestSinInternet(t *testing.T) {
	u := newUpdater("http://127.0.0.1:1")
	u.exe = filepath.Join(t.TempDir(), "a.exe")
	u.check()
	if u.get().St != "no" {
		t.Fatal(u.get())
	}
}
