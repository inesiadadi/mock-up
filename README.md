# Automated EN18031 Compliance Verification — UI MockUp

Mockup interattivo dell'interfaccia utente per la web app di verifica automatizzata della conformità ai requisiti di sicurezza dello standard europeo **EN 18031** (Direttiva RED 2014/53/UE).

Realizzato come riferimento visivo per il team di progettazione e sviluppo. Non contiene logica applicativa reale: i dati sono simulati e le operazioni di salvataggio/esportazione sono placeholder.

---

## Stack

- **React 18** — componenti funzionali, hooks
- **Vite 5** — dev server e build
- CSS puro con custom properties (nessun framework UI esterno)

---

## Avvio rapido

```bash
# 1. Installa le dipendenze
npm install

# 2. Avvia il dev server
npm run dev
```

L'app sarà disponibile su [http://localhost:5173](http://localhost:5173).

---

## Struttura del progetto

```
src/
├── App.jsx                  # Router basato su stato, gestione dispositivo unico
├── index.css                # Design system (CSS custom properties, componenti base)
├── data.js                  # Dati mock: dispositivi, asset, decision tree
│
├── components/
│   ├── Icons.jsx            # Set di icone SVG inline
│   ├── Shared.jsx           # Componenti condivisi: Sidebar, Topbar, Modal, Badge
│   └── TreeGraph.jsx        # Visualizzazione SVG dei decision tree (layout binario)
│
└── pages/
    ├── LandingPage.jsx      # Schermata iniziale: crea / importa / riprendi sessione
    ├── DeviceDetailPage.jsx # Dettaglio dispositivo + gestione asset
    ├── AssetDetailPage.jsx  # Dettaglio asset + lista requisiti EN18031
    ├── EvaluationPage.jsx   # Sessione di valutazione: navigazione DT + risposta Sì/No
    ├── ResultsPage.jsx      # Riepilogo risultati PASS/FAIL + esportazione report
    └── DecisionTreePage.jsx # Gestione decision tree: lista + editor
```

---

## Flusso utente

```
Landing
  ├── Crea dispositivo  ──┐
  ├── Importa da file   ──┤──▶  Dettaglio dispositivo
  └── Riprendi sessione ──┘          │
                                     ├──▶  Dettaglio asset
                                     │
                                     └──▶  Sessione valutazione
                                                │
                                                ├──▶  Esecuzione decision tree (Sì/No)
                                                │
                                                └──▶  Risultati + esportazione report
```

La sidebar espone anche la sezione **Decision Tree** per la gestione e modifica degli alberi decisionali associati ai requisiti ACM/AUM.

---

## Riferimenti normativi

- Capitolato C1 — *Automated EN18031 Compliance Verification* — Bluewind S.r.l.
- Standard EN 18031 (requisiti di sicurezza per dispositivi radio e IoT)
- Analisi dei Requisiti v0.5.0 — casi d'uso UC-1 / UC-42
