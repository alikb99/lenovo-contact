(function () {
  "use strict";

  // ---------------------------
  // Mobile Menu
  // ---------------------------
  const menuBtn = document.querySelector("[data-menu-btn]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("is-open");
      const isOpen = mobileMenu.classList.contains("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu when a link is clicked
    mobileMenu.addEventListener("click", (e) => {
      const target = e.target;
      if (target && target.classList && target.classList.contains("mobile-link")) {
        mobileMenu.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ---------------------------
  // Contact Form
  // ---------------------------
  const form = document.getElementById("contactForm");
  const result = document.getElementById("formResult");

  function setResult(type, text) {
    if (!result) return;

    result.className = "form-result";
    if (type === "ok") result.classList.add("is-ok");
    if (type === "bad") result.classList.add("is-bad");
    result.textContent = text;
  }

  function normalizePhone(phone) {
    return (phone || "")
      .trim()
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)) // تبدیل اعداد فارسی به انگلیسی
      .replace(/\s|-/g, "");
  }

  function isValidIranMobile(phone) {
    // 09xxxxxxxxx یا +989xxxxxxxxx یا 989xxxxxxxxx
    const p = normalizePhone(phone);
    return /^(\+?98|0)?9\d{9}$/.test(p);
  }

  async function postJson(url, payload) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    // تلاش برای خواندن JSON (حتی اگر خطا باشد)
    let data = null;
    try {
      data = await res.json();
    } catch (_) {
      data = null;
    }

    return { res, data };
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');

      const name = (form.name?.value || "").trim();
      const phoneRaw = (form.phone?.value || "").trim();
      const phone = normalizePhone(phoneRaw);
      const message = (form.message?.value || "").trim();

      const device = (form.device?.value || "").trim();
      const service = (form.service?.value || "").trim();

      const consentEl = document.getElementById("consent");
      const consent = consentEl ? consentEl.checked : true;

      // Validation
      if (!name || !phone || !message || !consent) {
        setResult("bad", "لطفا فیلدهای ضروری را کامل کنید و تیک موافقت را بزنید.");
        return;
      }

      // اگر فقط موبایل می خواهی:
      if (!isValidIranMobile(phone)) {
        setResult("bad", "شماره موبایل معتبر نیست. مثال: 0912XXXXXXX");
        return;
      }

      if (submitBtn) {
        submitBtn.classList.add("is-loading");
        submitBtn.disabled = true;
      }

      setResult("", ""); // پاک کردن پیام قبلی

      try {
        const payload = {
          name,
          phone,
          device,
          service,
          message
        };

        // اگر contact-handler.php در ریشه سایت است این درست است:
        const { res, data } = await postJson("/contact-handler.php", payload);

        // هم status و هم بدنه را چک می کنیم
        if (!res.ok) throw new Error("network");
        if (!data || data.ok !== true) throw new Error("bad_response");

        setResult("ok", "پیام شما با موفقیت ثبت شد. به زودی برای هماهنگی با شما تماس می گیریم.");
        form.reset();
      } catch (err) {
        setResult("bad", "ارسال پیام ناموفق بود. لطفا دوباره تلاش کنید یا با ما تماس بگیرید.");
      } finally {
        if (submitBtn) {
          submitBtn.classList.remove("is-loading");
          submitBtn.disabled = false;
        }
      }
    });

    form.addEventListener("reset", () => {
      if (result) {
        result.className = "form-result";
        result.textContent = "";
      }
    });
  }
})();
