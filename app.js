


const DB_KEY = 'faith_colleges_queue_v2';
const CURRENT_REF_KEY = 'faith_current_application_v2';

const $ = (id) => document.getElementById(id);


const readData = () => {
    try {
        return JSON.parse(localStorage.getItem(DB_KEY)) || [];
    } catch {
        return [];
    }
};



const writeData = (items) => {
    localStorage.setItem(DB_KEY, JSON.stringify(items));
};



const clean = (value) => {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
};



const refCode = () => {
    return 'FC-' +
        Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).slice(2, 5).toUpperCase();
};



const ticketCode = n => {
    return 'A-' + String(n).padStart(3, '0');
};



const activeIdExists = (id, items) => {
    return items.some(s =>
        s.schoolId.toUpperCase() === id.toUpperCase() &&
        ['pending', 'waiting', 'processing'].includes(s.status)
    );
};



const byQueue = items => {
    return items
        .filter(s => Number.isInteger(s.queueNumber))
        .sort((a, b) => a.queueNumber - b.queueNumber);
};




function setupRegistration() {

    const form = $('registrationForm');

    if (!form) return;

    form.addEventListener('submit', e => {

        e.preventDefault();

        const message = $('formMessage');
        message.textContent = '';

        if (!form.reportValidity()) return;

        const fd = new FormData(form);

        const id = String(fd.get('schoolId'))
            .trim()
            .toUpperCase();

        if (!id) {
            message.textContent =
                'Please enter your official School ID.';
            return;
        }

        const data = readData();

        
        if (activeIdExists(id, data)) {

            message.textContent =
                'This School ID already has a pending or active registration. ' +
                'Please check your existing application or contact the registrar.';

            return;
        }

        
        const student = {

            reference: refCode(),

            schoolId: id,

            firstName: String(fd.get('firstName')).trim(),

            lastName: String(fd.get('lastName')).trim(),

            grade: String(fd.get('grade')),

            strand: String(fd.get('strand')).trim(),

            purpose: String(fd.get('purpose')),

            status: 'pending',

            queueNumber: null,

            createdAt: new Date().toISOString()

        };

        data.push(student);

        writeData(data);

        localStorage.setItem(
            CURRENT_REF_KEY,
            student.reference
        );

        location.href = 'validation.html';

    });

}



function currentStudent() {

    const ref = localStorage.getItem(CURRENT_REF_KEY);

    return readData().find(s => s.reference === ref);

}



function renderValidation() {

    const root = $('validationContent');

    if (!root) return;

    const s = currentStudent();

   
    if (!s) {

        root.innerHTML = `
            <div class="status-icon">?</div>

            <h2>No application found</h2>

            <p>
                Submit a registration first to view an application status.
            </p>

            <a class="btn btn-primary" href="register.html">
                Register now
            </a>
        `;

        return;
    }


    let body = '';


    if (s.status === 'pending') {

        body = `
            <div class="status-icon">⌛</div>

            <span class="status-label pending">
                PENDING VALIDATION
            </span>

            <h2>Application received</h2>

            <p>
                Your details have been submitted.
                The registrar must verify your School ID
                before you can enter the active queue.
            </p>
        `;

    }


   
    else if (s.status === 'rejected') {

        body = `
            <div class="status-icon bad">!</div>

            <span class="status-label rejected">
                NOT APPROVED
            </span>

            <h2>Application not approved</h2>

            <p>
                Please contact the registrar for assistance.
                Your application has not been added to the queue.
            </p>
        `;

    }


   
    else {

        body = `
            <div class="status-icon good">✓</div>

            <span class="status-label approved">
                APPROVED
            </span>

            <h2>Your application is approved</h2>

            <p>
                Your queue ticket has been generated.
                You can now view your ticket and monitor
                the public queue.
            </p>

            <a class="btn btn-primary" href="ticket.html">
                VIEW MY TICKET →
            </a>
        `;

    }


    root.innerHTML = body + `
        <div class="reference-box">
            Application reference:
            <b>${clean(s.reference)}</b>
        </div>
    `;

}




function renderTicket() {

    const root = $('ticketContent');

    if (!root) return;

    const s = currentStudent();


    // Ticket not yet available
    if (!s || !Number.isInteger(s.queueNumber)) {

        root.innerHTML = `
            <div class="empty-state">
                A queue ticket will appear here after
                the registrar approves your application.
            </div>

            <div class="center-actions">
                <a class="btn btn-primary" href="validation.html">
                    Check application status
                </a>
            </div>
        `;

        return;
    }


   
    const ahead = byQueue(readData())
        .filter(x =>
            x.queueNumber < s.queueNumber &&
            ['waiting', 'processing'].includes(x.status)
        ).length;


    
    root.innerHTML = `

        <div class="ticket-top">

            <small>YOUR QUEUE NUMBER</small>

            <h2>${ticketCode(s.queueNumber)}</h2>

            <p>${clean(s.status.toUpperCase())}</p>

        </div>


        <div class="ticket-details">

            <div>
                <small>Student name</small>
                <strong>
                    ${clean(s.firstName)} ${clean(s.lastName)}
                </strong>
            </div>

            <div>
                <small>School ID</small>
                <strong>${clean(s.schoolId)}</strong>
            </div>

            <div>
                <small>Grade / Program</small>
                <strong>
                    ${clean(s.grade)} · ${clean(s.strand)}
                </strong>
            </div>

            <div>
                <small>Purpose</small>
                <strong>${clean(s.purpose)}</strong>
            </div>

            <div>
                <small>People ahead</small>
                <strong>${ahead}</strong>
            </div>

            <div>
                <small>Application reference</small>
                <strong>${clean(s.reference)}</strong>
            </div>

        </div>

    `;

}




function makeSeat(s, admin = false) {

    const el = document.createElement('div');

    el.className = 'seat ' + (
        s.status === 'waiting'
            ? 'waiting'
            : s.status === 'processing'
                ? 'processing'
                : 'completed'
    );


    el.innerHTML = `
        <strong>${ticketCode(s.queueNumber)}</strong>

        <small>
            ${
                admin
                    ? clean(s.firstName + ' ' + s.lastName)
                    : clean(
                        s.status.charAt(0).toUpperCase() +
                        s.status.slice(1)
                    )
            }
        </small>

        ${
            admin
                ? `<small>${clean(s.schoolId)}</small>`
                : ''
        }
    `;

    return el;

}



function renderSeats(targetId, admin = false) {

    const root = $(targetId);

    if (!root) return;

    const seats = byQueue(readData());

    root.innerHTML = '';


    if (!seats.length) {

        root.innerHTML = `
            <div class="empty-state">
                No approved students are currently in the queue.
            </div>
        `;

        return;
    }


    seats.forEach(s => {
        root.appendChild(makeSeat(s, admin));
    });

}



function renderPublic() {

    renderSeats('publicSeats', false);

}




function renderAdmin() {

    const pendingRoot = $('pendingList');

    if (!pendingRoot) return;

    const data = readData();

    const pending = data.filter(s => s.status === 'pending');

    pendingRoot.innerHTML = '';


    
    if (!pending.length) {

        pendingRoot.innerHTML = `
            <div class="empty-state">
                There are no applications waiting for validation.
            </div>
        `;

    }


    
    pending.forEach(s => {

        const card = document.createElement('article');

        card.className = 'pending-card';

        card.innerHTML = `

            <h3>
                ${clean(s.firstName)} ${clean(s.lastName)}
            </h3>

            <p>
                <b>School ID:</b>
                ${clean(s.schoolId)}
            </p>

            <p>
                <b>Grade / Program:</b>
                ${clean(s.grade)} · ${clean(s.strand)}
            </p>

            <p>
                <b>Purpose:</b>
                ${clean(s.purpose)}
            </p>

            <p class="reference-text">
                Reference: ${clean(s.reference)}
            </p>

            <div class="pending-actions">

                <button
                    class="btn btn-green"
                    type="button"
                    data-action="approve"
                    data-ref="${clean(s.reference)}">

                    Approve & add to queue

                </button>

                <button
                    class="btn btn-reject"
                    type="button"
                    data-action="reject"
                    data-ref="${clean(s.reference)}">

                    Reject

                </button>

            </div>

        `;

        pendingRoot.appendChild(card);

    });


    
    $('totalCount').textContent = data.length;

    $('pendingCount').textContent = pending.length;

    $('waitingCount').textContent =
        data.filter(s => s.status === 'waiting').length;

    $('completedCount').textContent =
        data.filter(s => s.status === 'completed').length;


    
    renderSeats('adminSeats', true);

}



function approve(ref) {

    const data = readData();

    const s = data.find(x =>
        x.reference === ref &&
        x.status === 'pending'
    );

    if (!s) return;


    
    const used = data
        .filter(x => Number.isInteger(x.queueNumber))
        .map(x => x.queueNumber);

    s.queueNumber = used.length
        ? Math.max(...used) + 1
        : 1;

    s.status = 'waiting';

    writeData(data);

    renderAdmin();

    renderValidation();

}



function reject(ref) {

    const data = readData();

    const s = data.find(x =>
        x.reference === ref &&
        x.status === 'pending'
    );

    if (!s) return;

    s.status = 'rejected';

    writeData(data);

    renderAdmin();

    renderValidation();

}




function callNext() {

    const data = readData();

    const msg = $('adminMessage');


    
    if (data.some(s => s.status === 'processing')) {

        msg.textContent =
            'A student is already being processed. ' +
            'Complete that registration first.';

        return;
    }


    
    const next = byQueue(data)
        .find(s => s.status === 'waiting');


    if (!next) {

        msg.textContent = 'There are no waiting students.';

        return;
    }


    next.status = 'processing';

    writeData(data);

    msg.textContent =
        `Now processing ${ticketCode(next.queueNumber)}.`;

    renderAdmin();

}



function completeCurrent() {

    const data = readData();

    const current = data.find(s => s.status === 'processing');

    const msg = $('adminMessage');


    if (!current) {

        msg.textContent =
            'There is no student currently being processed.';

        return;
    }


    current.status = 'completed';

    writeData(data);

    msg.textContent =
        `${ticketCode(current.queueNumber)} has been marked completed.`;

    renderAdmin();

}



function setupAdmin() {

    const root = $('pendingList');

    if (!root) return;


    
    root.addEventListener('click', e => {

        const b = e.target.closest('button[data-action]');

        if (!b) return;


        if (b.dataset.action === 'approve') {
            approve(b.dataset.ref);
        }

        if (b.dataset.action === 'reject') {
            reject(b.dataset.ref);
        }

    });


    
    $('callNext').addEventListener('click', callNext);

    $('completeCurrent').addEventListener(
        'click',
        completeCurrent
    );

}




document.addEventListener('DOMContentLoaded', () => {

    setupRegistration();

    setupAdmin();

    renderValidation();

    renderTicket();

    renderPublic();

    renderAdmin();


    
    const refresh = $('refreshQueue');

    if (refresh) {
        refresh.addEventListener('click', renderPublic);
    }

});




window.addEventListener('storage', () => {

    renderValidation();

    renderTicket();

    renderPublic();

    renderAdmin();

});
