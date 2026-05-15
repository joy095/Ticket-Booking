(function () {
  chrome.storage.local.get(null, async function (data) {
    // --- HELPER 1: Fill standard inputs and native <select> elements ---
    function setNativeValue(element, value) {
      if (!element || !value) return;
      const valueSetter =
        Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value",
        )?.set ||
        Object.getOwnPropertyDescriptor(
          window.HTMLSelectElement.prototype,
          "value",
        )?.set;
      const prototype = Object.getPrototypeOf(element);
      const prototypeValueSetter = Object.getOwnPropertyDescriptor(
        prototype,
        "value",
      )?.set;

      if (valueSetter && valueSetter !== prototypeValueSetter) {
        prototypeValueSetter.call(element, value);
      } else if (prototypeValueSetter) {
        prototypeValueSetter.call(element, value);
      } else {
        element.value = value;
      }

      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
      // Trigger keyup for autocomplete dropdowns
      element.dispatchEvent(
        new KeyboardEvent("keyup", { bubbles: true, key: "a" }),
      );
    }

    // --- HELPER 2: Select options in PrimeNG custom dropdowns (<p-dropdown>) ---
    async function selectPrimeNGDropdown(formControlName, valueText) {
      if (!valueText) return;
      const dropdown = document.querySelector(
        `p-dropdown[formcontrolname="${formControlName}"]`,
      );
      if (!dropdown) return;

      const trigger =
        dropdown.querySelector(".ui-dropdown-trigger") ||
        dropdown.querySelector('div[role="button"]');
      if (trigger) trigger.click();
      else return;

      // Wait for dropdown animation to render the list
      await new Promise((r) => setTimeout(r, 200));

      const listItems = document.querySelectorAll(
        "li.ui-dropdown-item span, p-dropdownitem li span",
      );
      for (let item of listItems) {
        if (
          item.innerText.trim().toUpperCase() === valueText.trim().toUpperCase()
        ) {
          item.click();
          break;
        }
      }
    }

    // =====================================================================
    // PAGE DETECTION & AUTO-FILL LOGIC
    // =====================================================================

    // 1. DETECT & FILL: PASSENGER DETAILS PAGE
    // We check this first because it's the most complex page.
    const passNameInput =
      document.querySelector(
        'p-autocomplete[formcontrolname="passengerName"] input',
      ) || document.querySelector('input[placeholder="Name"]');
    if (passNameInput) {
      console.log("Detected Passenger Details Page");

      if (data.passName) setNativeValue(passNameInput, data.passName);
      if (data.passAge)
        setNativeValue(
          document.querySelector('input[formcontrolname="passengerAge"]'),
          data.passAge,
        );
      if (data.passGender)
        setNativeValue(
          document.querySelector('select[formcontrolname="passengerGender"]'),
          data.passGender,
        );
      if (data.passBerth)
        setNativeValue(
          document.querySelector(
            'select[formcontrolname="passengerBerthChoice"]',
          ),
          data.passBerth,
        );

      if (data.passMobile) {
        const mobileInput = document.querySelector(
          'input[formcontrolname="mobileNumber"]',
        );
        setNativeValue(mobileInput, data.passMobile);
      }

      if (data.autoUpgrade) {
        const upgradeCheckbox = document.querySelector(
          'input[formcontrolname="autoUpgradationSelected"]',
        );
        if (upgradeCheckbox && !upgradeCheckbox.checked)
          upgradeCheckbox.click();
      }

      if (data.paymentType) {
        const paymentLabel = document.querySelector(
          `label[for="${data.paymentType}"]`,
        );
        if (paymentLabel) paymentLabel.click();
      }

      // Skip Loyalty popup if present
      const skipLoyaltyLabel = document.querySelector('label[for="lo-3"]');
      if (skipLoyaltyLabel) skipLoyaltyLabel.click();

      return; // Stop script execution here
    }

    // 2. DETECT & FILL: LOGIN FORM
    const userInput =
      document.querySelector('input[formcontrolname="userid"]') ||
      document.querySelector('input[placeholder*="User Name"]');
    const passInput =
      document.querySelector('input[formcontrolname="password"]') ||
      document.querySelector('input[type="password"]');

    if (userInput && passInput && data.username && data.password) {
      console.log("Detected Login Form");
      setNativeValue(userInput, data.username);
      setNativeValue(passInput, data.password);
      return;
    }

    // 3. DETECT & FILL: JOURNEY PLANNER & TRAIN LIST (MODIFY SEARCH)
    // This covers both the Home Page and the Train List page you just provided.
    const fromInput = document.querySelector(
      'p-autocomplete[formcontrolname="origin"] input',
    );
    const toInput = document.querySelector(
      'p-autocomplete[formcontrolname="destination"] input',
    );
    const dateInput = document.querySelector(
      'p-calendar[formcontrolname="journeyDate"] input',
    );

    if (fromInput || toInput || dateInput) {
      console.log("Detected Journey Planner / Modify Search");

      if (fromInput && data.fromStation)
        setNativeValue(fromInput, data.fromStation);
      if (toInput && data.toStation) setNativeValue(toInput, data.toStation);
      if (dateInput && data.journeyDate) {
        setNativeValue(dateInput, ""); // Clear existing date
        setTimeout(() => setNativeValue(dateInput, data.journeyDate), 100);
      }

      if (data.journeyClass)
        await selectPrimeNGDropdown("journeyClass", data.journeyClass);
      if (data.journeyQuota) {
        await new Promise((r) => setTimeout(r, 100)); // Prevent dropdown overlap
        await selectPrimeNGDropdown("journeyQuota", data.journeyQuota);
      }
      return;
    }

    // If nothing matches
    alert(
      "No supported forms found on this page. Please open a valid IRCTC form.",
    );
  });
})();
