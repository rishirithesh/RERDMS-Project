const API_URL = 'http://localhost:5000/api';
let severityChartInstance = null;
let typeChartInstance = null;

// Database Log Simulator
function logDBMS(action, query) {
    const logContainer = document.getElementById('db-logs');
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}.${now.getMilliseconds()}`;

    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span class="log-time">[${time}]</span> <strong>${action}</strong><br/><code>${query}</code>`;

    logContainer.prepend(entry);
}

// Navigation
function showSection(sectionId, element) {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));

    document.getElementById(sectionId).classList.add('active');
    if (element) element.classList.add('active');

    // Trigger Data Loads with Logs
    if (sectionId === 'dashboard') loadStats();
    if (sectionId === 'view-incidents') loadIncidents();
    if (sectionId === 'view-units') loadUnits();
}

// Create Incident
document.getElementById('incident-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const callerData = {
        name: document.getElementById('caller_name').value,
        phone: document.getElementById('caller_phone').value,
        address: document.getElementById('location').value
    };

    logDBMS('INSERT', `db.callers.insertOne(${JSON.stringify(callerData)})`);

    try {
        const callerRes = await fetch(`${API_URL}/callers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(callerData)
        });
        const callerResult = await callerRes.json();

        const incidentData = {
            type: document.getElementById('type').value,
            location: document.getElementById('location').value,
            severity: document.getElementById('severity').value,
            caller: {
                caller_id: callerResult.data._id,
                name: callerResult.data.name,
                phone: callerResult.data.phone
            }
        };

        logDBMS('INSERT', `db.incidents.insertOne(${JSON.stringify(incidentData)})`);

        const incidentRes = await fetch(`${API_URL}/incidents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(incidentData)
        });

        if (incidentRes.ok) {
            alert('Complex Document Inserted Successfully!');
            e.target.reset();
            document.querySelector('a[onclick="showSection(\'view-incidents\', this)"]').click();
        }
    } catch (error) {
        console.error(error);
    }
});

// Load Dashboard Stats
async function loadStats() {
    logDBMS('AGGREGATE', "db.incidents.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }])");
    logDBMS('AGGREGATE', "db.incidents.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }])");

    try {
        const res = await fetch(`${API_URL}/stats`);
        const json = await res.json();
        const data = json.data;

        // Update text counters
        let totalIncidents = 0;
        data.incidentsByStatus.forEach(i => totalIncidents += i.count);

        document.getElementById('stats-summary').innerHTML = `
      <div class="stat-box"><h3>Total System Reports</h3><div class="big-number">${totalIncidents}</div></div>
      <div class="stat-box"><h3>Unique Incident Types</h3><div class="big-number">${data.incidentsByType.length}</div></div>
      <div class="stat-box"><h3>Active Assets</h3><div class="big-number">${data.resourceUsage.reduce((acc, r) => acc + r.count, 0)}</div></div>
    `;

        // Render Charts
        renderCharts(data.incidentsBySeverity, data.incidentsByType);

    } catch (error) {
        console.error(error);
    }
}

function renderCharts(severityData, typeData) {
    // Configs
    Chart.defaults.color = '#9CA3AF';
    Chart.defaults.borderColor = '#374151';

    // Severity Donut
    const ctxSev = document.getElementById('severityChart');
    if (severityChartInstance) severityChartInstance.destroy();
    severityChartInstance = new Chart(ctxSev, {
        type: 'doughnut',
        data: {
            labels: severityData.map(d => d._id),
            datasets: [{
                data: severityData.map(d => d.count),
                backgroundColor: ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
                borderWidth: 0
            }]
        },
        options: { cutout: '70%', plugins: { legend: { position: 'bottom' } } }
    });

    // Type Bar
    const ctxType = document.getElementById('typeChart');
    if (typeChartInstance) typeChartInstance.destroy();
    typeChartInstance = new Chart(ctxType, {
        type: 'bar',
        data: {
            labels: typeData.map(d => d._id),
            datasets: [{
                label: 'Incident Count',
                data: typeData.map(d => d.count),
                backgroundColor: '#3B82F6',
                borderRadius: 4
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
            plugins: { legend: { display: false } }
        }
    });
}

// Load Active Incidents
async function loadIncidents() {
    logDBMS('QUERY (INDEXED)', "db.incidents.find({ status: { $in: ['Pending', 'Units Assigned'] } }).sort({ date_time: -1 })");

    try {
        const [incRes, unitsRes] = await Promise.all([
            fetch(`${API_URL}/incidents/active`),
            fetch(`${API_URL}/units/available`)
        ]);

        const { data: incidents } = await incRes.json();
        const { data: availableUnits } = await unitsRes.json();

        const unitOptions = availableUnits.map(u => `<option value="${u._id}" data-type="${u.type}">${u.name} (${u.type})</option>`).join('');

        const container = document.getElementById('incidents-container');
        container.innerHTML = incidents.length === 0 ? '<p style="color:var(--success)">No active incidents. The city is safe.</p>' : '';

        incidents.forEach(inc => {
            const severityClass = inc.severity.toLowerCase(); // critical, high, medium, low

            const card = document.createElement('div');
            card.className = `incident-card ${severityClass}`;
            card.innerHTML = `
        <div class="incident-header">
          <h3>🚨 ${inc.type} @ ${inc.location}</h3>
          <span class="badge">${inc.status}</span>
        </div>
        <div class="incident-meta">
          <span><strong>Severity:</strong> ${inc.severity}</span>
          <span><strong>Time:</strong> ${new Date(inc.date_time).toLocaleTimeString()}</span>
        </div>
        
        <div class="embedded-data">
          // Embedded Caller Subdocument<br/>
          "caller": {<br/>
          &nbsp;&nbsp;"name": "${inc.caller.name}",<br/>
          &nbsp;&nbsp;"phone": "${inc.caller.phone}"<br/>
          }
        </div>
        
        <div class="embedded-data" style="color:#10B981">
          // Embedded Assigned Units Array<br/>
           "assigned_units": [ ${inc.assigned_units.map(u => `"{ type: '${u.unit_type}', status: '${u.status}' }"`).join(', ')} ]
        </div>
        
        <div class="dispatch-controls">
          <select id="unit-select-${inc._id}" ${availableUnits.length ? '' : 'disabled'}>
            ${availableUnits.length ? unitOptions : '<option>No Fleet Units Available</option>'}
          </select>
          <button class="btn primary" onclick="assignUnit('${inc._id}')" ${availableUnits.length ? '' : 'disabled'}>Atomic Dispatch</button>
          <button class="btn secondary" onclick="updateStatus('${inc._id}', 'Resolved')">Mark Resolved</button>
        </div>
      `;
            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);
    }
}

// Assign Unit with ATOMCITY
async function assignUnit(incidentId) {
    const select = document.getElementById(`unit-select-${incidentId}`);
    const unitId = select.value;
    const unitType = select.options[select.selectedIndex].getAttribute('data-type');

    if (!unitId) return;

    logDBMS('TRANSACTION START', "session.startTransaction()");
    logDBMS('UPDATE_1', `db.incidents.updateOne({_id: '${incidentId}'}, {$push: {assigned_units: ...}})`);
    logDBMS('UPDATE_2', `db.response_units.updateOne({_id: '${unitId}'}, {$set: {status: 'Dispatched'}})`);
    logDBMS('TRANSACTION COMMIT', "session.commitTransaction()");

    try {
        await fetch(`${API_URL}/incidents/assign-unit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ incident_id: incidentId, unit_id: unitId, unit_type: unitType })
        });

        // Slight delay to mimic complex operation
        setTimeout(() => {
            loadIncidents();
        }, 500);
    } catch (err) {
        console.error(err);
    }
}

async function updateStatus(incidentId, status) {
    logDBMS('UPDATE', `db.incidents.findByIdAndUpdate('${incidentId}', {status: '${status}'})`);
    try {
        await fetch(`${API_URL}/incidents/${incidentId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        loadIncidents();
    } catch (err) {
        console.error(err);
    }
}

// Load Fleet Units
async function loadUnits() {
    logDBMS('QUERY', "db.response_units.find().populate('department_id')");

    try {
        const res = await fetch(`${API_URL}/units/available`); // Grabs available ones
        const { data: units } = await res.json();

        const container = document.getElementById('units-container');
        container.innerHTML = units.length === 0 ? '<p>No units tracking.</p>' : '';

        units.forEach(u => {
            const card = document.createElement('div');
            card.className = 'unit-card';
            card.innerHTML = `
        <h3 style="margin-bottom:10px; color:var(--text-main)">${u.name}</h3>
        <p style="color:var(--text-muted); margin-bottom:5px"><strong>Type:</strong> ${u.type}</p>
        <p style="color:var(--text-muted); margin-bottom:5px"><strong>Department ID:</strong> <br/><span style="font-size:0.8rem; font-family:monospace; color:var(--accent)">${u.department_id._id}</span></p>
        <span class="badge" style="background:rgba(16, 185, 129, 0.2); color:var(--success); border-color:var(--success); margin-top:10px; display:inline-block">${u.status}</span>
      `;
            container.appendChild(card);
        });
    } catch (err) {
        console.error(err);
    }
}

// Init Dashboard instantly
window.onload = () => {
    showSection('dashboard', document.querySelector('.nav-links a.active'));
};
