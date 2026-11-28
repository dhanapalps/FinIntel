// Webpack emits ES-module code for all entry points, including dev styles.js.
module.exports = (_target, html) => html.replace(/<script\b([^>]*)>/g, (tag, attributes) =>
  /\btype\s*=/.test(attributes) ? tag : `<script type="module"${attributes}>`);