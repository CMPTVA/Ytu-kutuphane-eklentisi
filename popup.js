
const LIBRARY_URL = "https://ktp.yildiz.edu.tr/";

const TARGET_LIBRARY = "Davutpaşa Merkez Kütüphanesi";

const statusElement = document.getElementById("status");
const lastCheckedElement = document.getElementById("lastChecked");
const refreshButton = document.getElementById("refreshButton");

function normalizeText(text) {
  return text
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/\s+/g, " ")
    .trim();
}

function showStatus(status) {
  statusElement.textContent = status;

  statusElement.className = "status";

  if (status === "AÇIK") {
    statusElement.classList.add("open");
  } else if (status === "KAPALI") {
    statusElement.classList.add("closed");
  } else {
    statusElement.classList.add("unknown");
  }
}

async function checkLibraryStatus() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Kontrol ediliyor...";

  try {
    const response = await fetch(LIBRARY_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Web sitesine ulaşılamadı.");
    }

    const html = await response.text();

    const documentContent = new DOMParser().parseFromString(
      html,
      "text/html"
    );

    const pageText = normalizeText(
      documentContent.body.innerText ||
      documentContent.body.textContent ||
      ""
    );

    if (!pageText.includes(normalizeText(TARGET_LIBRARY))) {
      throw new Error("Kütüphane bilgisi bulunamadı.");
    }

    const statusMatch = pageText.match(
      /7\s*\/\s*24\s*(acik|kapali)/
    );

    if (!statusMatch) {
      showStatus("Bilgi Alınamadı");
    } else if (statusMatch[1] === "acik") {
      showStatus("AÇIK");
    } else {
      showStatus("KAPALI");
    }

  } catch (error) {
    console.error("Kütüphane kontrol hatası:", error);
    showStatus("Bilgi Alınamadı");

  } finally {
    lastCheckedElement.textContent = new Date().toLocaleString(
      "tr-TR",
      {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    );

    refreshButton.disabled = false;
    refreshButton.textContent = "Yenile";
  }
}

checkLibraryStatus();

refreshButton.addEventListener(
  "click",
  checkLibraryStatus
);
