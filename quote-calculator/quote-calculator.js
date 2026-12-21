/* Local-only estimate helper. No customer data is stored or transmitted. */
(function (root) {
  "use strict";

  function number(value, label) {
    if (typeof value === "string" && value.trim() === "") {
      throw new TypeError(label + " is required.");
    }
    const result = Number(value);
    if (!Number.isFinite(result) || result < 0 || result > 1000000) {
      throw new RangeError(label + " must be between 0 and 1,000,000.");
    }
    return result;
  }

  function calculateEstimate(input) {
    const hours = number(input.hours, "Hours");
    const hourlyRate = number(input.hourlyRate, "Hourly rate");
    const callout = number(input.callout, "Call-out");
    const materials = number(input.materials, "Materials");
    const other = number(input.other, "Other costs");
    const contingencyPercent = number(input.contingencyPercent, "Contingency");
    if (contingencyPercent > 100) throw new RangeError("Contingency must not exceed 100%.");
    const labor = hours * hourlyRate;
    const base = labor + callout + materials + other;
    const contingency = base * contingencyPercent / 100;
    const subtotal = base + contingency;
    const gst = input.includeGst === true ? subtotal * 0.10 : 0;
    return {
      labor: round(labor), base: round(base), contingency: round(contingency),
      subtotal: round(subtotal), gst: round(gst), total: round(subtotal + gst)
    };
  }

  function round(value) { return Math.round((value + Number.EPSILON) * 100) / 100; }

  function attach() {
    const form = document.querySelector("#estimate-form");
    if (!form) return;
    const money = value => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(value);
    const output = document.querySelector("#estimate-result");
    const calculate = () => {
      try {
        const result = calculateEstimate({
          hours: form.elements.hours.value,
          hourlyRate: form.elements.hourlyRate.value,
          callout: form.elements.callout.value,
          materials: form.elements.materials.value,
          other: form.elements.other.value,
          contingencyPercent: form.elements.contingencyPercent.value,
          includeGst: form.elements.includeGst.checked
        });
        output.textContent = "Indicative estimate: " + money(result.total) +
          " (subtotal " + money(result.subtotal) + ", GST " + money(result.gst) + ").";
      } catch (error) {
        output.textContent = error.message;
      }
    };
    form.addEventListener("input", calculate);
    form.addEventListener("change", calculate);
    document.querySelector("#print-estimate").addEventListener("click", () => window.print());
    calculate();
  }

  const api = { calculateEstimate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.NocturneQuoteCalculator = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach);
    else attach();
  }
})(globalThis);
