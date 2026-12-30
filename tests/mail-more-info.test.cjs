const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function cardWithMail(entities, states) {
  const elements = new Map();
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = { querySelector: () => null };
    }
    dispatchEvent(event) { this.lastEvent = event; return true; }
  }
  class CustomEvent {
    constructor(type, options) { this.type = type; Object.assign(this, options); }
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "parcel-card.js"), "utf8"), {
    HTMLElement, CustomEvent,
    customElements: {
      get: (name) => elements.get(name),
      define: (name, ctor) => elements.set(name, ctor)
    },
    window: {}, console: { info() {} }
  });
  const Card = elements.get("parcel-card");
  const card = new Card();
  card._config.mail_entities = entities;
  card._hass = { states };
  return card;
}

test("single mailbox shows a clickable row and dispatches native More Info", () => {
  const card = cardWithMail(["sensor.mail"], {"sensor.mail": {state:"2"}});
  const html = card._renderMailRow(card._mailCount());
  assert.match(html, /<button[^>]*data-mail-more-info="sensor.mail"/s);
  assert.match(html, /<b>2<\/b> szt\./);
  let onClick;
  let stopped = false;
  card.shadowRoot.querySelectorAll = () => [{
    dataset: { mailMoreInfo: "sensor.mail" },
    addEventListener(type, cb) { assert.equal(type, "click"); onClick = cb; }
  }];
  card._bindMailMoreInfo();
  onClick({ stopPropagation: () => { stopped = true; } });
  assert.equal(stopped, true);
  assert.equal(card.lastEvent.type, "hass-more-info");
  assert.equal(card.lastEvent.detail.entityId, "sensor.mail");
  assert.equal(card.lastEvent.bubbles, true);
  assert.equal(card.lastEvent.composed, true);
});

test("multiple mailboxes preserve the total and allow selection", () => {
  const card = cardWithMail(["sensor.a", "input_number.b"], {
    "sensor.a": { state:"2", attributes:{ friendly_name:"A & B" } },
    "input_number.b": { state:"3" }
  });
  assert.equal(card._mailCount(), 5);
  card.shadowRoot.querySelector = () => ({open:true});
  const html = card._renderMailRow(card._mailCount());
  assert.match(html, /<details class="mail-entities" open>/);
  assert.match(html, /data-mail-more-info="sensor.a"/);
  assert.match(html, /data-mail-more-info="input_number.b"/);
  assert.match(html, /A &amp; B/);
  card._openMailMoreInfo("input_number.b");
  assert.equal(card.lastEvent.detail.entityId, "input_number.b");
});

test("zero counts remain hidden and invalid targets do not dispatch", () => {
  const card = cardWithMail(["sensor.mail", "sensor.missing"], {
    "sensor.mail": {state:"0"},
    "sensor.other": {state:"3"}
  });
  assert.equal(card._renderMailRow(card._mailCount()), "");
  card._openMailMoreInfo("sensor.missing");
  card._openMailMoreInfo("sensor.other");
  assert.equal(card.lastEvent, undefined);
});
