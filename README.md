# the5vs demo pages - static backup

A simulation of a clinic front desk on WhatsApp: the visitor chats on one side, and the booking lands on the desk screen on the other side.

This is the static backup of the live demo at https://the5vs-demo-bot.netlify.app/clinic-desk/ . Same pages, same rule-based engine (no model, no API key), but here everything runs in the browser: there is no server, so a booking and the chat are kept in that browser's local storage and are still there after a reload, but they never leave the device, and another browser or phone will not see it.

- `/` the dental front desk demo
- `/?slug=derma` the dermatology and laser demo
- `/demo/` the WhatsApp-style chat demo (the live one is at https://the5vs-demo-bot.netlify.app/demo)
- `/demo/?slug=derma` the same chat on the dermatology config

Nothing on these pages sends anything anywhere: the only files loaded are the page itself and the two local scripts beside it. The bookings and the chat (on both `/` and `/demo/`) are saved in this browser's local storage only, so a reload shows the conversation and the bookings again, and clearing site data removes them. On the front desk page (`/`) the booking stays on the desk screen after a reload, but the chat bubbles do not come back: the chat restarts with the welcome message.

A simulation, not a real clinic, and not affiliated with any clinic. The prices in the derma demo are placeholder demo numbers.
