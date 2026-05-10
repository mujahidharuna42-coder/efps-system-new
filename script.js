const API = "http://localhost:3000/api";

// Open modal form
function openForm() {
    document.getElementById('modal').style.display = "block";
}

// Close modal form
function closeForm() {
    document.getElementById('modal').style.display = "none";
}

// Save flight to database
async function saveFlight() {
    const flight = {
        flightNumber: document.getElementById('flightNumber').value,
        aircraft: document.getElementById('aircraft').value,
        altitude: document.getElementById('altitude').value,
        time: document.getElementById('time').value,
        type: document.getElementById('type').value,
        status: document.getElementById('status').value
    };

    if (!flight.flightNumber) {
        alert("Please enter flight number");
        return;
    }

    try {
        const response = await fetch(API + "/flights", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(flight)
        });

        if (response.ok) {
            closeForm();
            loadFlights();
            // Clear form
            document.getElementById('flightNumber').value = "";
            document.getElementById('aircraft').value = "";
            document.getElementById('altitude').value = "";
            document.getElementById('time').value = "";
            document.getElementById('type').value = "departure";
            document.getElementById('status').value = "Scheduled";
        } else {
            alert("Failed to save flight");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Cannot connect to server. Make sure server is running.");
    }
}

// Load and display flights
async function loadFlights() {
    try {
        const response = await fetch(API + "/flights");
        const flights = await response.json();

        const departureList = document.getElementById('departure-list');
        const arrivalList = document.getElementById('arrival-list');

        departureList.innerHTML = "";
        arrivalList.innerHTML = "";

        if (flights.length === 0) {
            departureList.innerHTML = '<div class="empty-message">No flights yet. Click + to add.</div>';
            arrivalList.innerHTML = '<div class="empty-message">No flights yet. Click + to add.</div>';
            return;
        }

        flights.forEach(flight => {
            // Check for altitude conflict
            let hasConflict = false;
            flights.forEach(other => {
                if (flight.id !== other.id && flight.altitude === other.altitude && flight.altitude) {
                    hasConflict = true;
                }
            });

            const strip = document.createElement('div');
            strip.className = hasConflict ? "strip conflict" : "strip";
            strip.setAttribute('data-id', flight.id);
            strip.draggable = true;

            // Color based on status
            if (flight.status === 'Airborne') strip.style.borderLeftColor = "#ff6b6b";
            if (flight.status === 'Landed') strip.style.borderLeftColor = "#6c757d";

            strip.innerHTML = `
                <b>${flight.flightNumber}</b><br>
                ${flight.aircraft || '-'}<br>
                ${flight.altitude || '-'}<br>
                ${flight.time || '-'}<br>
                <small>Status: ${flight.status || 'Scheduled'}</small><br>
                <button onclick="editFlight(${flight.id})">✏️ Edit</button>
                <button onclick="deleteFlight(${flight.id})">🗑️ Delete</button>
            `;

            // Drag events
            strip.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', flight.id);
                strip.classList.add('dragging');
            });

            strip.addEventListener('dragend', () => {
                strip.classList.remove('dragging');
            });

            // Add to correct column
            if (flight.type === 'departure') {
                departureList.appendChild(strip);
            } else {
                arrivalList.appendChild(strip);
            }
        });
    } catch (error) {
        console.error("Error loading flights:", error);
    }
}

// Delete flight
async function deleteFlight(id) {
    if (confirm("Delete this flight?")) {
        try {
            const response = await fetch(API + "/flights/" + id, {
                method: "DELETE"
            });
            
            if (response.ok) {
                loadFlights();
            } else {
                alert("Delete failed");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Cannot connect to server");
        }
    }
}

// Edit flight
async function editFlight(id) {
    const newAltitude = prompt("Enter new altitude (or leave empty):");
    const newStatus = prompt("Enter new status (Scheduled/Airborne/Landed):");
    
    if (!newAltitude && !newStatus) return;
    
    try {
        const response = await fetch(API + "/flights/" + id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                altitude: newAltitude || null,
                status: newStatus || null
            })
        });
        
        if (response.ok) {
            loadFlights();
        } else {
            alert("Update failed");
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

// Drag and drop setup
function setupDragAndDrop() {
    const departureColumn = document.getElementById('departure-column');
    const arrivalColumn = document.getElementById('arrival-column');

    function handleDrop(e, newType) {
        e.preventDefault();
        const flightId = e.dataTransfer.getData('text/plain');
        
        fetch(API + "/flights/" + flightId, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: newType })
        })
        .then(response => {
            if (response.ok) loadFlights();
        })
        .catch(error => console.error("Drop error:", error));
    }

    departureColumn.addEventListener('dragover', (e) => e.preventDefault());
    departureColumn.addEventListener('drop', (e) => handleDrop(e, 'departure'));

    arrivalColumn.addEventListener('dragover', (e) => e.preventDefault());
    arrivalColumn.addEventListener('drop', (e) => handleDrop(e, 'arrival'));
}

// Clock function
function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString();
}

// Initialize
updateClock();
setInterval(updateClock, 1000);
loadFlights();
setupDragAndDrop();