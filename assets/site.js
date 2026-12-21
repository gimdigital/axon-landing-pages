(() => {
  const config = window.AXON_CONFIG || {};
  const product = document.body.dataset.product;
  const siteScript = document.querySelector('script[src*="site.js"]');
  const siteBasePath = siteScript
    ? new URL(".", new URL(siteScript.getAttribute("src"), window.location.href)).pathname.replace(/assets\/$/, "")
    : "/";
  const sitePath = (path) => `${siteBasePath}${String(path).replace(/^\/+/, "")}`;

  document.querySelectorAll('a[href^="/biopsia/"], a[href^="/marcadores/"], a[href="/obrigado"]').forEach((link) => {
    link.href = sitePath(link.getAttribute("href"));
  });
  const menuToggle = document.querySelector(".menu-toggle");
  const pageNavigation = document.querySelector(".page-navigation");
  if (menuToggle && pageNavigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      pageNavigation.classList.toggle("is-open", !isOpen);
    });
    pageNavigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        pageNavigation.classList.remove("is-open");
      });
    });
  }
  const messages = {
    magnum: "Olá! Vim pela página do Magnum BD e gostaria de mais informações.",
    encor: "Olá! Vim pela página do EnCor Enspire e gostaria de mais informações.",
    ultraclip: "Olá! Vim pela página do UltraClip BD e gostaria de mais informações."
  };
  const thankyouMessages = {
    magnum: "Olá! Acabei de pedir uma cotação do Magnum BD pelo site.",
    enspire: "Olá! Acabei de pedir uma proposta do EnCor Enspire pelo site.",
    ultraclip: "Olá! Acabei de pedir uma cotação do UltraClip pelo site."
  };
  const ready = (value) => typeof value === "string" && value.trim() && !value.includes("[INSERIR");
  const digits = (value) => (value || "").replace(/\D/g, "");
  const whatsappNumber = digits(config.whatsappNumber);
  if (ready(config.siteOrigin)) {
    try {
      const origin = new URL(config.siteOrigin);
      if (origin.protocol === "https:") {
        const canonicalUrl = new URL(window.location.pathname, origin.origin).href;
        const canonical = document.querySelector("[data-canonical]");
        const ogUrl = document.querySelector("[data-og-url]");
        if (canonical) canonical.href = canonicalUrl;
        if (ogUrl) ogUrl.content = canonicalUrl;
      }
    } catch { /* Skip invalid or non-HTTPS origins until configured. */ }
  }
  const notice = document.createElement("div");
  notice.className = "site-notice";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
  document.body.append(notice);

  document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
    const explicitWhatsAppUrl = link.dataset.whatsappUrl;
    if (ready(explicitWhatsAppUrl)) {
      link.href = explicitWhatsAppUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      return;
    }
    if (ready(config.whatsappNumber) && whatsappNumber.length >= 10) {
      link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messages[product])}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        notice.textContent = "O WhatsApp oficial da Axon será habilitado após a configuração do número comercial.";
        notice.classList.add("is-visible");
        window.setTimeout(() => notice.classList.remove("is-visible"), 6000);
      });
    }
  });

  document.querySelectorAll("[data-privacy-link]").forEach((link) => {
    if (ready(config.privacyUrl)) link.href = config.privacyUrl;
    else link.addEventListener("click", (event) => {
      event.preventDefault();
      notice.textContent = "O link da Política de Privacidade precisa ser configurado antes da publicação.";
      notice.classList.add("is-visible");
      window.setTimeout(() => notice.classList.remove("is-visible"), 6000);
    });
  });

  const thankyou = document.querySelector("[data-thankyou]");
  if (thankyou) {
    const key = new URLSearchParams(window.location.search).get("produto");
    const previous = sessionStorage.getItem("axon_quote_confirmed");
    const destinations = { magnum: "biopsia/magnum/", enspire: "biopsia/vacuo/", encor: "biopsia/vacuo/", ultraclip: "marcadores/mama/" };
    if (!key || key !== previous || !destinations[key]) {
      window.location.replace(sitePath(destinations[key] || "biopsia/magnum/"));
      return;
    }
    sessionStorage.removeItem("axon_quote_confirmed");
    document.querySelector("[data-return-product]").href = sitePath(destinations[key]);
    const label = { magnum: "Magnum BD", enspire: "EnCor Enspire", encor: "EnCor Enspire", ultraclip: "UltraClip BD" }[key];
    document.querySelector("[data-thankyou-product]").textContent = label;
    const waLink = document.querySelector("[data-thankyou-whatsapp]");
    waLink.href = `https://wa.me/556121948553?text=${encodeURIComponent(thankyouMessages[key])}`;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    return;
  }

  const form = document.querySelector("[data-quote-form]");
  if (!form) return;
  const status = form.querySelector(".form-message");
  const phone = form.elements.phone;
  const url = new URL(window.location.href);
  form.elements.landingPage.value = `${url.origin}${url.pathname}`;

  const whatsappQuote = form.hasAttribute("data-whatsapp-quote");
  const showWhatsAppQuote = () => {
    const fields = new FormData(form);
    const message = [
      `Olá! Gostaria de solicitar uma cotação do ${fields.get("product")}.`,
      "",
      ...[
        ["Nome", "name"],
        ["E-mail profissional", "email"],
        ["WhatsApp com DDD", "phone"],
        ["Hospital ou clínica", "institution"],
        ["Cargo", "role"],
        ["Estado", "state"],
        ["Quantidade de agulhas por mês", "monthlyNeedles"],
        ["CNPJ da instituição", "cnpj"]
      ].flatMap(([label, name]) => {
        const value = fields.get(name)?.trim();
        return value ? [`${label}: ${value}`] : [];
      })
    ].join("\n");
    const destination = new URL(`https://wa.me/${whatsappNumber.length >= 10 ? whatsappNumber : "556121948553"}`);
    destination.searchParams.set("text", message);
    window.location.assign(destination.href);
  };

  if (whatsappQuote && ready(config.leadEndpoint)) status.textContent = "";
  phone.addEventListener("input", () => phone.setCustomValidity(""));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    phone.setCustomValidity( /^\D*(?:\d\D*){10,11}$/.test(phone.value) ? "" : "Informe um telefone com DDD e 10 ou 11 dígitos.");
    if (!form.reportValidity()) return;

    if (!ready(config.leadEndpoint)) {
      if (whatsappQuote) {
        showWhatsAppQuote();
        return;
      }
      status.textContent = "A cotação online ficará disponível após a Axon configurar o canal seguro de recebimento de leads.";
      return;
    }

    const submit = form.querySelector("[type=submit]");
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    status.textContent = "Enviando sua solicitação…";
    const values = Object.fromEntries(new FormData(form).entries());
    const query = new URLSearchParams(window.location.search);
    const attribution = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "ref"].forEach((key) => {
      const value = query.get(key);
      if (value) attribution[key] = value;
    });
    const payload = { ...values, product, page: url.pathname, referrer: document.referrer || "", attribution };
    try {
      const response = await fetch(config.leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "omit"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.accepted !== true) throw new Error("submission-not-confirmed");
      const trackingProduct = product === "encor" ? "enspire" : product;
      const stateCodes = {
        "Distrito Federal":"DF", "Goiás":"GO", "Bahia":"BA", "Sergipe":"SE", "Alagoas":"AL",
        "Pernambuco":"PE", "Paraíba":"PB", "Rio Grande do Norte":"RN", "Ceará":"CE",
        "Piauí":"PI", "Maranhão":"MA", "Outro":"OUTRO"
      };
      const phoneDigits = digits(values.phone);
      const e164Phone = phoneDigits.startsWith("55") ? `+${phoneDigits}` : `+55${phoneDigits}`;
      const needle = values.monthlyNeedles === "20 ou mais" ? "20_ou_mais" : values.monthlyNeedles === "Menos de 20" ? "menos_de_20" : undefined;
      sessionStorage.setItem("axon_quote_confirmed", trackingProduct);
      let redirected = false;
      const redirectToThankyou = () => {
        if (redirected) return;
        redirected = true;
        window.location.assign(`${sitePath("obrigado/")}?produto=${encodeURIComponent(trackingProduct)}`);
      };
      const leadEvent = {
        event: "lead_form",
        name: values.name || "",
        email: values.email || "",
        phone: e164Phone,
        hospital_clinic: values.institution || "",
        position: values.role || "",
        cnpj: values.cnpj || "",
        state: stateCodes[values.state] || "",
        product: trackingProduct,
        eventCallback: redirectToThankyou,
        eventTimeout: 1200
      };
      if (needle) leadEvent.needle = needle;
      window.dataLayer = window.dataLayer || [];
      try {
        window.dataLayer.push(leadEvent);
      } catch {
        redirectToThankyou();
      }
      window.setTimeout(redirectToThankyou, 1200);
    } catch {
      status.textContent = "Não foi possível confirmar o envio. Seus dados não foram contabilizados. Tente novamente ou fale com a Axon.";
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
    }
  });
})();
