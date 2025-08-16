document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('poppata-form');
    const elenco = document.getElementById('elenco');
    const downloadBtn = document.getElementById('download-btn');
    const caricaFileInput = document.getElementById('carica-file');
    const caricaBtn = document.getElementById('carica-btn');

    // Funzione per caricare i dati dal localStorage e mostrarli
    function caricaPoppate() {
        const poppateSalvate = JSON.parse(localStorage.getItem('poppate')) || [];
        elenco.innerHTML = ''; // Pulisce l'elenco prima di ricaricarlo

        if (poppateSalvate.length === 0) {
            elenco.innerHTML = '<li style="text-align: center; color: #777;">Nessuna poppata registrata.</li>';
        } else {
            poppateSalvate.forEach(poppata => {
                const li = document.createElement('li');
                li.textContent = `
                    ${poppata.orario ? new Date(poppata.orario).toLocaleString() : 'N/A'} - 
                    ${poppata.quantita} ml da ${poppata.fonte}
                `;
                elenco.appendChild(li);
            });
        }
    }

    // Al caricamento della pagina, carica le poppate
    caricaPoppate();

    // Gestione dell'invio del form
    form.addEventListener('submit', function(event) {
        event.preventDefault(); // Impedisce il ricaricamento della pagina

        const quantita = document.getElementById('quantita').value;
        const orario = document.getElementById('orario').value;
        const fonte = document.querySelector('input[name="fonte"]:checked').value;

        // Crea un oggetto con i dati
        const nuovaPoppata = {
            quantita: quantita,
            orario: orario,
            fonte: fonte
        };

        // Recupera le poppate esistenti, aggiunge quella nuova e la salva
        const poppateEsistenti = JSON.parse(localStorage.getItem('poppate')) || [];
        poppateEsistenti.push(nuovaPoppata);
        localStorage.setItem('poppate', JSON.stringify(poppateEsistenti));

        // Ricarica la lista per mostrare la nuova poppata
        caricaPoppate();
        
        // Pulisce il form
        form.reset();
    });

    // Gestione del click sul pulsante di download
    downloadBtn.addEventListener('click', function() {
        const poppateSalvate = localStorage.getItem('poppate');
        
        if (!poppateSalvate || JSON.parse(poppateSalvate).length === 0) {
            alert('Non ci sono dati da scaricare!');
            return;
        }

        const blob = new Blob([poppateSalvate], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dati_poppate.json';
        document.body.appendChild(a);
        a.click();
        
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Gestione del click sul pulsante di caricamento
    caricaBtn.addEventListener('click', function() {
        const file = caricaFileInput.files[0];
        
        if (!file) {
            alert('Seleziona un file da caricare.');
            return;
        }

        const reader = new FileReader();

        reader.onload = function(e) {
            try {
                const datiCaricati = JSON.parse(e.target.result);

                if (Array.isArray(datiCaricati)) {
                    localStorage.setItem('poppate', JSON.stringify(datiCaricati));
                    caricaPoppate();
                    alert('Dati caricati con successo!');
                } else {
                    alert('Il file non contiene un formato dati valido.');
                }
            } catch (error) {
                alert('Errore nella lettura del file. Assicurati che sia un file JSON valido.');
                console.error('Errore di parsing:', error);
            }
        };

        reader.readAsText(file);
    });
});