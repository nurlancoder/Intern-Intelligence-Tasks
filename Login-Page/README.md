# Login Page

A responsive sign up / log in page built with HTML, CSS and vanilla JavaScript.

## Features

- Sign up and log in in one card, with keyboard-friendly tabs (arrow keys switch tabs)
- Live validation with clear inline messages
- Password strength meter and show/hide toggle
- Accessible: labelled fields, `aria-invalid`, `role="alert"` errors, visible focus, reduced-motion support
- Responsive from small phones to desktop

## Run

Open `index.html` in a browser. No install or build needed.

## Validation rules

| Field | Rule |
|---|---|
| Username | At least 3 characters |
| Email | Valid email format |
| Password (sign up) | At least 8 characters with letters and numbers |

## Note

This is a front-end demo. Nothing is sent to a server or stored. Connect the `submit` handlers in `js/app.js` to a real API before production use.

## Structure

```text
Login-Page/
├── css/style.css
├── js/app.js
├── index.html
└── LICENSE
```

## License

MIT. See [LICENSE](LICENSE).
