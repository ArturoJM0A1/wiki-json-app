import { useState, useEffect, useCallback, useRef } from "react";

function App() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resultCount, setResultCount] = useState(0);

  const abortControllerRef = useRef(null);

  // Función para realizar la búsqueda en Wikipedia
  const buscarWikipedia = useCallback(async (query) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const url = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&format=json&origin=*`;

      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      setResults(data.query.search);
      setResultCount(data.query.searchinfo.totalhits || 0);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError("Ocurrió un error al buscar. Inténtalo de nuevo.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce: esperar 500ms después de que el usuario deje de escribir
  useEffect(() => {
    if (search.trim() === "") {
      setResults([]);
      setResultCount(0);
      return;
    }

    const timer = setTimeout(() => {
      buscarWikipedia(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, buscarWikipedia]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && search.trim() !== "") {
      buscarWikipedia(search);
    }
  };

  const clearSearch = () => {
    setSearch("");
    setResults([]);
    setResultCount(0);
    setError(null);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Buscador Wikipedia JSON</h1>

      <div style={styles.searchBox}>
        <input
          type="text"
          placeholder="Buscar artículo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            ...styles.input,
            paddingRight: search ? "35px" : "15px", // condicional ahora dentro del componente
          }}
        />
        {search && (
          <button onClick={clearSearch} style={styles.clearButton}>
            ✕
          </button>
        )}
        <button
          onClick={() => buscarWikipedia(search)}
          disabled={loading || !search.trim()}
          style={styles.button}
        >
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {!loading && !error && search && results.length === 0 && (
        <p style={styles.noResults}>No se encontraron resultados.</p>
      )}

      {resultCount > 0 && (
        <p style={styles.resultCount}>
          {resultCount} resultado{resultCount !== 1 ? "s" : ""} encontrado
          {resultCount !== 1 ? "s" : ""}
        </p>
      )}

      {loading && <p style={styles.loading}>Cargando...</p>}

      <div style={styles.results}>
        {results.map((item) => (
          <div key={item.pageid} style={styles.resultCard}>
            <h3 style={styles.resultTitle}>{item.title}</h3>
            <p
              style={styles.snippet}
              dangerouslySetInnerHTML={{ __html: item.snippet }}
            />
            <a
              href={`https://es.wikipedia.org/?curid=${item.pageid}`}
              target="_blank"
              rel="noreferrer"
              style={styles.link}
            >
              Ver artículo completo →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

// Estilos (ya no contienen referencias a variables del componente)
const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "40px 20px",
    fontFamily: "Arial, sans-serif",
  },
  title: {
    textAlign: "center",
    color: "#333",
    marginBottom: "30px",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "20px",
    position: "relative",
  },
  input: {
    flex: 1,
    padding: "12px 15px",
    fontSize: "16px",
    border: "2px solid #ddd",
    borderRadius: "8px",
    outline: "none",
    transition: "border-color 0.3s",
    // paddingRight se aplica directamente en el elemento, no aquí
  },
  clearButton: {
    position: "absolute",
    right: "90px", // ajustado para que no se superponga al botón buscar
    background: "transparent",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    color: "#999",
    padding: "0 5px",
  },
  button: {
    padding: "12px 24px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
    transition: "background-color 0.3s",
    whiteSpace: "nowrap",
  },
  error: {
    color: "#dc3545",
    textAlign: "center",
    marginBottom: "15px",
  },
  noResults: {
    textAlign: "center",
    color: "#666",
    fontSize: "18px",
    marginTop: "30px",
  },
  resultCount: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "15px",
  },
  loading: {
    textAlign: "center",
    color: "#007bff",
    fontSize: "18px",
  },
  results: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  resultCard: {
    padding: "20px",
    border: "1px solid #eee",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
    transition: "transform 0.2s",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  resultTitle: {
    marginTop: 0,
    marginBottom: "10px",
    color: "#007bff",
  },
  snippet: {
    marginBottom: "10px",
    lineHeight: 1.6,
    color: "#555",
  },
  link: {
    color: "#28a745",
    textDecoration: "none",
    fontWeight: "bold",
  },
};

export default App;