let records = JSON.parse(localStorage.getItem("shiftRecords")) || [];

let editIndex = -1;

const form = document.getElementById("shiftForm");
const tableBody = document.getElementById("tableBody");

displayRecords();
updateDashboard();
updateRanking();

/* ===========================
   SAVE / UPDATE ENTRY
=========================== */

form.addEventListener("submit", function (e) {

    e.preventDefault();

    const employee =
        document.getElementById("employee").value;

    const date =
        document.getElementById("date").value;

    const shift =
        document.querySelector(
            'input[name="shift"]:checked'
        )?.value;

    const otCount =
        Number(document.getElementById("ot").value);

    if (!employee || !date || !shift) {

        alert("Please fill all fields");

        return;
    }
    const day =
    new Date(date).getDay();

if (day === 0 || day === 6) {

    alert(
        "Saturday and Sunday are holidays. Entry cannot be added."
    );
    return;
}

   const duplicate = records.find(
    (record, index) =>
        record.employee === employee &&
        record.date === date &&
        index !== editIndex
);
    if (duplicate) {

        alert(
            "Entry already exists for this employee on this date."
        );

        return;
    }

    const record = {
        employee,
        date,
        shift,
        otCount
    };

    if (editIndex === -1) {

        records.unshift(record);

        alert("Entry Saved Successfully");

    } else {

    records[editIndex] = record;

    alert("Entry Updated Successfully");

    editIndex = -1;

    document.getElementById("saveBtn")
        .textContent = "Save Entry";

    document.getElementById("clearBtn")
        .style.display = "inline-block";

    document.getElementById("cancelBtn")
        .style.display = "none";
}
 document.getElementById("cancelBtn")
.addEventListener("click", () => {

    form.reset();

    editIndex = -1;

    document.getElementById("saveBtn")
        .textContent = "Save Entry";

    document.getElementById("clearBtn")
        .style.display = "inline-block";

    document.getElementById("cancelBtn")
        .style.display = "none";
});

    saveToLocal();

    displayRecords();

    updateDashboard();
    updateRanking();

    form.reset();
});


const dateInput =
    document.getElementById("date");

dateInput.addEventListener(
    "change",
    showDayName
);

function showDayName() {

    const selectedDate =
        document.getElementById("date").value;

    if (!selectedDate) return;

    const date =
        new Date(selectedDate);

    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const dayName =
        days[date.getDay()];

    const dayDisplay =
        document.getElementById("dayDisplay");

    const holidayMessage =
        document.getElementById("holidayMessage");

    if (
        dayName === "Saturday" ||
        dayName === "Sunday"
    ) {

        dayDisplay.textContent =
            `⚠ ${dayName}`;

        dayDisplay.style.color =
            "#dc2626";

        holidayMessage.style.display =
            "block";

        holidayMessage.textContent =
            `${dayName} is a holiday. Shift entry cannot be added.`;

    }
    else {

        dayDisplay.textContent =
            `✅ ${dayName}`;

        dayDisplay.style.color =
            "#16a34a";

        holidayMessage.style.display =
            "none";
    }
}
/* ===========================
   LOCAL STORAGE
=========================== */

function saveToLocal() {

    localStorage.setItem(
        "shiftRecords",
        JSON.stringify(records)
    );
}

/* ===========================
   DISPLAY RECORDS
=========================== */

function displayRecords() {

    tableBody.innerHTML = "";

    if (records.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    No Records Found
                </td>
            </tr>
        `;

        return;
    }

    records.forEach((record, index) => {

        tableBody.innerHTML += `
        
        <tr>

            <td>
   <span
    class="employee-badge"
    style="background:${getEmployeeColor(record.employee)}"
    onclick="showEmployeeProfile('${record.employee}')">

    ${record.employee}

</span>
</td>
            <td>${record.date}</td>
            <td>${record.shift}</td>
            <td>${record.otCount}</td>
            <td>
                <button
                    class="edit-btn"
                    onclick="editRecord(${index})">
                    Edit
                </button>
                <button
                    class="delete-btn"
                    onclick="deleteRecord(${index})">
                    Delete
                </button>
            </td>

        </tr>
        
        `;
    });
}

// Show employee profile in modal
function showEmployeeProfile(employee) {

    const empRecords =
        records.filter(
            record =>
                record.employee === employee
        );

    const workingDays = 
        empRecords.filter(record => {

            const day =
                new Date(record.date)
                .getDay();

            return day >= 1 && day <= 5;

        }).length;

    const totalOT =
        empRecords.reduce(
            (sum, record) =>
                sum + record.otCount,
            0
        );

    const otHours =
        totalOT * 4;

    const attendance =
        ((workingDays / 22) * 100)
        .toFixed(0);

    document
        .getElementById(
            "profileDetails"
        ).innerHTML = `

        <h2>${employee}</h2>

        <hr><br>

        <p>
            <strong>Working Days:</strong>
            ${workingDays}
        </p>

        <p>
            <strong>Total OT:</strong>
            ${totalOT}
        </p>

        <p>
            <strong>OT Hours:</strong>
            ${otHours}
        </p>

        <p>
            <strong>Attendance %:</strong>
            ${attendance}%
        </p>

    `;

    document
        .getElementById(
            "profileModal"
        ).style.display = "block";
}

function closeProfile() {

    document
        .getElementById(
            "profileModal"
        ).style.display = "none";
}

// Generate top  ranking based on OT hours
function updateRanking() {

    const employeeOT = {};

    records.forEach(record => {

        if (!employeeOT[record.employee]) {

            employeeOT[record.employee] = 0;
        }

        employeeOT[record.employee] +=
            record.otCount * 4;
    });

    const sortedEmployees =
        Object.entries(employeeOT)
        .sort((a, b) => b[1] - a[1]);

    const container =
        document.getElementById(
            "rankingContainer"
        );

    if (!container) return;

    if (sortedEmployees.length === 0) {

        container.innerHTML = `
            <div class="empty">
                No ranking data available
            </div>
        `;

        return;
    }

    const topEmployee =
        sortedEmployees[0];

    container.innerHTML = `

        <div class="ranking-card">

            <div class="rank-number">
                🏆
            </div>

            <div class="rank-title">
                Top OT Employee
            </div>

            <div class="rank-name">
                ${topEmployee[0]}
            </div>

            <div class="rank-hours">
                ${topEmployee[1]} Hours
            </div>

        </div>

    `;
}

/* ===========================
   EDIT RECORD
=========================== */

function editRecord(index) {

    const record = records[index];

    document.getElementById("employee").value =
        record.employee;

    document.getElementById("date").value =
        record.date;

    document.getElementById("ot").value =
        record.otCount;

    document.querySelector(
        `input[value="${record.shift}"]`
    ).checked = true;

    editIndex = index;
    document.getElementById("saveBtn")
    .textContent = "Update Entry";

document.getElementById("clearBtn")
    .style.display = "none";

document.getElementById("cancelBtn")
    .style.display = "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
   
}

/* ===========================
   DELETE RECORD
=========================== */

function deleteRecord(index) {

    const confirmDelete =
        confirm("Are you sure you want to delete this entry?");

    if (!confirmDelete) return;

    records.splice(index, 1);

    saveToLocal();

    displayRecords();

    updateDashboard();

    updateRanking();

    alert("Record Deleted");
}

/* ===========================
   CLEAR ALL DATA
=========================== */

document
.getElementById("clearBtn")
.addEventListener("click", () => {

    const confirmClear =
        confirm("Delete all records?");

    if (!confirmClear) return;

    records = [];

    localStorage.removeItem(
        "shiftRecords"
    );

    displayRecords();

    updateDashboard();
    updateRanking();

    document.getElementById("report").innerHTML =
        `
        <div class="empty">
            Weekly report will appear here
        </div>
        `;

    alert("All Records Deleted");
});

/* ===========================
   DASHBOARD STATS
=========================== */

function updateDashboard() {

    document.getElementById("entryCount")
        .textContent = records.length;

    const uniqueEmployees =
        [...new Set(
            records.map(
                record => record.employee
            )
        )];

    document.getElementById("empCount")
        .textContent = uniqueEmployees.length;

    let workingDays = 0;
    let totalOtHours = 0;
    records.forEach(record => {

        const day =
            new Date(record.date).getDay();

        if (day >= 1 && day <= 5) {

            workingDays++;
        }

        totalOtHours +=
            record.otCount * 4;
            
    });

    document.getElementById("workingDays")
        .textContent = workingDays;

    document.getElementById("totalOtHours")
        .textContent = totalOtHours;

    const avgOt =
    records.length > 0
    ? (totalOtHours / records.length).toFixed(1)
    : 0;

document.getElementById("avgOtHours")
    .textContent = avgOt;
}

/* ===========================
   SEARCH EMPLOYEE
=========================== */

document
.getElementById("searchInput")
.addEventListener("keyup", function () {

    const searchValue =
        this.value.toLowerCase();

    const rows =
        document.querySelectorAll(
            "#tableBody tr"
        );

    rows.forEach(row => {

        const employee =
            row.children[0]
            ?.textContent
            ?.toLowerCase() || "";

        if (
            employee.includes(searchValue)
        ) {

            row.style.display = "";

        } else {

            row.style.display = "none";
        }

    });
});

/* ===========================
   WEEKLY REPORT
=========================== */

document
.getElementById("reportBtn")
.addEventListener(
    "click",
    generateReport
);

function generateReport() {

    const selectedEmployee =
        document.getElementById(
            "reportEmployee"
        ).value;

    let filteredRecords = records;

    if (selectedEmployee) {

        filteredRecords =
            records.filter(
                record =>
                    record.employee ===
                    selectedEmployee
            );
    }

    if (filteredRecords.length === 0) {

        document.getElementById("report")
            .innerHTML =
            `
            <div class="empty">
                No Report Available
            </div>
            `;

        return;
    }

    const grouped = {};

    filteredRecords.forEach(record => {

        if (!grouped[record.employee]) {

            grouped[record.employee] = {
                workingDays: 0,
                totalOT: 0,
                details: []
            };
        }

        const day =
            new Date(record.date)
            .getDay();

        if (day >= 1 && day <= 5) {

            grouped[record.employee]
                .workingDays++;
        }

        grouped[record.employee]
            .totalOT += record.otCount;

        grouped[record.employee]
            .details.push(record);
    });

    let reportHTML = "";

    for (let employee in grouped) {

        const data =
            grouped[employee];

        reportHTML += `
        
        <div class="report-card">

            <h3>${employee}</h3>

            <p>
                <strong>Working Days:</strong>
                ${data.workingDays}
            </p>

            <p>
                <strong>Total OT:</strong>
                ${data.totalOT}
            </p>

            <p>
                <strong>Total OT Hours:</strong>
                ${data.totalOT * 4} Hours
            </p>

            <hr><br>

            <h4>Daily Details</h4>

            <ul>

                ${data.details.map(record => `
                
                <li>
                    ${record.date}
                    |
                    ${record.shift}
                    |
                    OT ${record.otCount}
                </li>

                `).join("")}

            </ul>

        </div>
        
        `;
    }

    document.getElementById("report")
        .innerHTML = reportHTML;
}

function getEmployeeColor(employee) {

    const colors = [
        "#2563eb",
        "#16a34a",
        "#ca8a04",
        "#9333ea",
        "#dc2626",
        "#0891b2",
        "#ea580c",
        "#ec4899",
        "#14b8a6",
        "#6366f1",
        "#22c55e",
        "#eab308",
        "#a855f7",
        "#f87171",
        "#06b6d4",
        "#f97316",
        "#ec4899",
        "#2dd4bf",
        "#818cf8"
    ];

    let sum = 0;

    for (let char of employee) {
        sum += char.charCodeAt(0);
    }

    return colors[sum % colors.length];
}

const themeBtn =
    document.getElementById(
        "themeBtn"
    );

const savedTheme =
    localStorage.getItem(
        "theme"
    );

if (savedTheme === "dark") {

    document.body.classList.add(
        "dark-mode"
    );

    themeBtn.textContent =
        "🌞 Light Mode";
}

themeBtn.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark-mode"
        );

        const isDark =
            document.body.classList.contains(
                "dark-mode"
            );

        localStorage.setItem(
            "theme",
            isDark ? "dark" : "light"
        );

        themeBtn.textContent =
            isDark
                ? "🌞 Light Mode"
                : "🌙 Dark Mode";
    }
);
