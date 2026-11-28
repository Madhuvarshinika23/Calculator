(function () {
  var current = "0", prev = null, op = null, fresh = false;
  var valueEl = document.getElementById("value");
  var exprEl = document.getElementById("expr");

  // Add thousands separators: 1234567 -> 1,234,567
  function fmt(s) {
    if (s === "Error") return s;
    var neg = s[0] === "-", p = (neg ? s.slice(1) : s).split(".");
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + p.join(".");
  }

  // Redraw the display
  function render() {
    valueEl.textContent = fmt(current);
    var len = valueEl.textContent.length;
    valueEl.style.fontSize = len > 12 ? "1.4rem" : len > 9 ? "1.8rem" : "2.4rem";
    exprEl.textContent = op ? fmt(prev) + " " + op : "";
  }

  // Do the math
  function calc(a, b, o) {
    a = parseFloat(a);
    b = parseFloat(b);
    var r;
    if (o === "+") r = a + b;
    else if (o === "−") r = a - b;
    else if (o === "×") r = a * b;
    else if (o === "÷") {
      if (b === 0) return "Error";
      r = a / b;
    }
    // toPrecision avoids results like 0.1 + 0.2 = 0.30000000000000004
    return String(parseFloat(r.toPrecision(12)));
  }

  function num(d) {
    if (current === "Error") clearAll();
    if (fresh) { current = "0"; fresh = false; }
    current = current === "0" ? d : current + d;
    if (current.replace(/[-.]/g, "").length > 15) current = current.slice(0, -1);
  }

  function dot() {
    if (current === "Error") clearAll();
    if (fresh) { current = "0"; fresh = false; }
    if (current.indexOf(".") === -1) current += ".";
  }

  function operator(o) {
    if (current === "Error") return;
    if (op && !fresh) current = calc(prev, current, op); // chain: 2 + 3 + ...
    prev = current;
    op = o;
    fresh = true;
  }

  function equals() {
    if (!op || current === "Error") return;
    var shown = fmt(prev) + " " + op + " " + fmt(current);
    current = calc(prev, current, op);
    op = null;
    prev = null;
    fresh = true;
    render();
    exprEl.textContent = shown + " =";
    return true;
  }

  function percent() {
    if (current === "Error") return;
    current = String(parseFloat((parseFloat(current) / 100).toPrecision(12)));
  }

  function back() {
    if (fresh || current === "Error") return;
    var oneDigit = current.length === 1 || (current.length === 2 && current[0] === "-");
    current = oneDigit ? "0" : current.slice(0, -1);
  }

  function clearAll() {
    current = "0";
    prev = null;
    op = null;
    fresh = false;
  }

  // One entry point for both clicks and keyboard presses
  function act(a, v) {
    var keepExpr = false;
    if (a === "num") num(v);
    else if (a === "dot") dot();
    else if (a === "op") operator(v);
    else if (a === "eq") keepExpr = equals();
    else if (a === "percent") percent();
    else if (a === "back") back();
    else if (a === "clear") clearAll();
    if (!keepExpr) render();
  }

  // Mouse / touch
  document.getElementById("keys").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) act(b.dataset.a, b.dataset.v);
  });

  // Keyboard
  document.addEventListener("keydown", function (e) {
    var k = e.key;
    if (/^[0-9]$/.test(k)) act("num", k);
    else if (k === ".") act("dot");
    else if (k === "+") act("op", "+");
    else if (k === "-") act("op", "−");
    else if (k === "*") act("op", "×");
    else if (k === "/") { e.preventDefault(); act("op", "÷"); }
    else if (k === "Enter" || k === "=") { e.preventDefault(); act("eq"); }
    else if (k === "Backspace") act("back");
    else if (k === "Escape") act("clear");
    else if (k === "%") act("percent");
  });

  render();
})();