document.addEventListener("DOMContentLoaded", () => {
  const fields = [
    "username",
    "password",
    "fromStation",
    "toStation",
    "journeyDate",
    "journeyClass",
    "journeyQuota",
    "passName",
    "passAge",
    "passGender",
    "passBerth",
    "passMobile",
    "paymentType",
    "autoUpgrade",
  ];

  chrome.storage.local.get(fields, (data) => {
    fields.forEach((field) => {
      const el = document.getElementById(field);
      if (el) {
        if (el.type === "checkbox") {
          el.checked = data[field] || false;
        } else {
          if (data[field]) el.value = data[field];
        }
      }
    });
  });
});

document.getElementById("saveBtn").addEventListener("click", () => {
  const data = {
    username: document.getElementById("username").value,
    password: document.getElementById("password").value,
    fromStation: document.getElementById("fromStation").value,
    toStation: document.getElementById("toStation").value,
    journeyDate: document.getElementById("journeyDate").value,
    journeyClass: document.getElementById("journeyClass").value,
    journeyQuota: document.getElementById("journeyQuota").value,

    passName: document.getElementById("passName").value,
    passAge: document.getElementById("passAge").value,
    passGender: document.getElementById("passGender").value,
    passBerth: document.getElementById("passBerth").value,
    passMobile: document.getElementById("passMobile").value,
    paymentType: document.getElementById("paymentType").value,
    autoUpgrade: document.getElementById("autoUpgrade").checked,
  };

  chrome.storage.local.set(data, () => {
    alert("All details saved securely!");
  });
});

document.getElementById("fillFormBtn").addEventListener("click", async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"],
  });
});
