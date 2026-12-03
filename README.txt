FAITH COLLEGES VIRTUAL QUEUE - PROTOTYPE

CONTENTS
- index.html       Homepage
- register.html    Student registration form
- validation.html  Application status page
- ticket.html      Approved student's digital ticket
- queue.html       Public queue seats (ticket numbers and status only)
- admin.html       Admin validation and queue management dashboard
- css/style.css    All website styling and responsive layout
- js/app.js        Registration, duplicate checking, validation and queue logic
- images/faith-logo.png  Logo image supplied for this project

HOW TO RUN
1. Extract the ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Open index.html in a browser (VS Code Live Server is recommended).
4. Register a test student using a sample School ID.
5. Open admin.html in the same browser and approve the pending application.
6. Return to validation.html and open the ticket after approval.
7. Use the admin dashboard to call the next student and complete registration.
8. Open queue.html to see the public seat colors.

TESTING DUPLICATE PREVENTION
A School ID with a pending, waiting, or processing application cannot submit another registration. A new registration is allowed after the previous one is completed or rejected, matching the prototype's current rules.

IMPORTANT LIMITATIONS
This is a front-end demonstration. It uses browser localStorage, so data is local to one browser profile and is not shared between devices. The admin page is not protected by real authentication. The duplicate check is client-side only and can be bypassed. Do not use real student data or deploy this version for actual school operations. A production system needs a backend, database unique constraint on active registrations, server-side validation, authenticated admin accounts, and appropriate privacy/security controls.

The page uses Google Fonts when internet access is available; system fallback fonts are used offline.
