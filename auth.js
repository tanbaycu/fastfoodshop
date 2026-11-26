/**
 * Auth.js - Handles client-side authentication using LocalStorage
 * Developed for Mon Ngon Express by tanbaycu
 */

const AUTH_KEY = "monngon_users";
const CURRENT_USER_KEY = "monngon_current_user";

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildAvatarUrl(name) {
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(name || "Khach")}&size=128&backgroundColor=f7d2d4,faebc8,d1e6dd`;
}

function getSafeAvatarUrl(avatar, name) {
  if (
    typeof avatar === "string" &&
    /^https?:\/\/|^images\//i.test(avatar.trim()) &&
    !avatar.includes("ui-avatars.com")
  ) {
    return escapeHtml(avatar.trim());
  }
  return escapeHtml(buildAvatarUrl(name));
}

// Synchronous pure-JS SHA-256 (FIPS 180-4) for client-side salted password hashing
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function stringToUtf8Bytes(input) {
  const str = String(input == null ? "" : input);
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str);
  }
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(++i);
      code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
    }
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }
  return new Uint8Array(bytes);
}

function sha256Hex(message) {
  const bytes = stringToUtf8Bytes(message);
  const byteLen = bytes.length;
  const bitLen = byteLen * 8;
  const totalLen = Math.ceil((byteLen + 9) / 64) * 64;
  const buf = new Uint8Array(totalLen);
  buf.set(bytes);
  buf[byteLen] = 0x80;

  const view = new DataView(buf.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 =
        ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^
        ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^
        (w[i - 15] >>> 3);
      const s1 =
        ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^
        ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^
        (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 =
        ((e >>> 6) | (e << 26)) ^
        ((e >>> 11) | (e << 21)) ^
        ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 =
        ((a >>> 2) | (a << 30)) ^
        ((a >>> 13) | (a << 19)) ^
        ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => (n >>> 0).toString(16).padStart(8, "0"))
    .join("");
}

function generateSalt() {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hashPassword(password) {
  const salt = generateSalt();
  return `sha256:${salt}:${sha256Hex(`${salt}:${password}`)}`;
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function verifyPassword(password, storedPassword) {
  if (typeof storedPassword !== "string") {
    return { valid: false, needsMigration: false };
  }
  if (storedPassword.startsWith("sha256:")) {
    const parts = storedPassword.split(":");
    if (parts.length !== 3) return { valid: false, needsMigration: false };
    const computed = sha256Hex(`${parts[1]}:${password}`);
    return { valid: constantTimeEqual(computed, parts[2]), needsMigration: false };
  }
  const matched = storedPassword === String(password);
  return { valid: matched, needsMigration: matched };
}

function readStoredUsers() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const Auth = {
  register: function (name, email, password) {
    const users = readStoredUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (users.find((u) => u && String(u.email || "").toLowerCase() === cleanEmail)) {
      return { success: false, message: "Email đã tồn tại!" };
    }

    const cleanName = String(name || "").trim();
    const newUser = {
      id: Date.now().toString(),
      name: cleanName,
      email: cleanEmail,
      password: hashPassword(password),
      phone: "",
      dob: "",
      address: "",
      avatar: buildAvatarUrl(cleanName),
    };

    users.push(newUser);
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    } catch {
      return { success: false, message: "Không thể lưu tài khoản (bộ nhớ trình duyệt đầy)." };
    }
    this.login(cleanEmail, password);

    return { success: true, message: "Đăng ký thành công!" };
  },

  login: function (email, password) {
    const users = readStoredUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const userIdx = users.findIndex(
      (u) => u && String(u.email || "").toLowerCase() === cleanEmail
    );

    if (userIdx !== -1) {
      const user = users[userIdx];
      const check = verifyPassword(password, user.password);
      if (check.valid) {
        if (check.needsMigration) {
          users[userIdx] = { ...user, password: hashPassword(password) };
          try {
            localStorage.setItem(AUTH_KEY, JSON.stringify(users));
          } catch {}
        }
        const { password: _pwd, ...userWithoutPassword } = users[userIdx];
        try {
          localStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(userWithoutPassword)
          );
        } catch {}
        window.dispatchEvent(new Event("auth-changed"));
        return { success: true, message: "Đăng nhập thành công!" };
      }
    }

    return { success: false, message: "Email hoặc mật khẩu không đúng!" };
  },

  updateProfile: function (updates) {
    const current = this.getCurrentUser();
    if (!current) {
      return { success: false, message: "Bạn chưa đăng nhập!" };
    }

    const nextName = (updates.name || current.name).trim();
    const nextUser = {
      ...current,
      name: nextName,
      phone: updates.phone !== undefined ? updates.phone.trim() : current.phone || "",
      dob: updates.dob !== undefined ? updates.dob.trim() : current.dob || "",
      address:
        updates.address !== undefined ? updates.address.trim() : current.address || "",
      avatar:
        nextName !== current.name
          ? buildAvatarUrl(nextName)
          : current.avatar || buildAvatarUrl(nextName),
    };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(nextUser));

    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
    const idx = users.findIndex((u) => u.id === current.id || u.email === current.email);
    if (idx !== -1) {
      users[idx] = {
        ...users[idx],
        name: nextUser.name,
        phone: nextUser.phone,
        dob: nextUser.dob,
        address: nextUser.address,
        avatar: nextUser.avatar,
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    }

    window.dispatchEvent(new Event("auth-changed"));
    return { success: true, user: nextUser, message: "Cập nhật hồ sơ thành công!" };
  },

  logout: function () {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.dispatchEvent(new Event("auth-changed"));
    window.location.href = "index.html";
  },

  getCurrentUser: function () {
    try {
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    } catch {
      return null;
    }
  },

  isLoggedIn: function () {
    return !!localStorage.getItem(CURRENT_USER_KEY);
  },

  updateUI: function () {
    const user = this.getCurrentUser();
    const headers = document.querySelectorAll("header");

    headers.forEach((header) => {
      let container = header.querySelector("#user-menu-container");
      if (!container) {
        const legacyBtn = header
          .querySelector('button i[data-lucide="user"], button svg.lucide-user')
          ?.closest("button");
        if (legacyBtn) {
          container = document.createElement("div");
          container.id = "user-menu-container";
          container.className = "relative";
          legacyBtn.replaceWith(container);
        }
      }

      if (!container) return;

      if (user) {
        const safeName = escapeHtml(user.name);
        const safeEmail = escapeHtml(user.email);
        const avatarSrc = getSafeAvatarUrl(user.avatar, user.name);

        container.innerHTML = `
          <div class="relative group" id="auth-menu">
            <button type="button" id="auth-menu-toggle" class="flex items-center gap-2 focus:outline-none p-1 rounded-[2px] border border-ink/15 hover:border-primary-600 bg-paper-card transition-all" aria-haspopup="true" aria-expanded="false" aria-label="Tài khoản ${safeName}">
              <img src="${avatarSrc}" alt="${safeName}" class="w-8 h-8 rounded-[2px] border border-ink/15 object-cover">
              <span class="hidden lg:block text-sm font-medium text-ink max-w-[100px] truncate pr-1">${safeName}</span>
              <i data-lucide="chevron-down" class="w-4 h-4 text-ink-muted hidden lg:block group-hover:text-primary-600 transition-colors"></i>
            </button>

            <div id="auth-menu-dropdown" class="absolute right-0 pt-3 w-64 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 ease-out transform translate-y-2 group-hover:translate-y-0 z-50">
              <div class="bg-paper-card rounded-[2px] shadow-ink-offset border border-ink overflow-hidden">
                <div class="px-5 py-4 border-b border-ink/15 bg-paper-alt">
                  <p class="text-sm font-bold text-ink truncate">${safeName}</p>
                  <p class="text-xs font-mono text-ink-muted truncate mt-0.5">${safeEmail}</p>
                </div>

                <div class="py-2">
                  <a href="profile.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-ink hover:bg-paper-alt hover:text-primary-600 transition-colors">
                    <i data-lucide="user" class="w-4 h-4 text-ink-muted"></i>
                    Hồ sơ của tôi
                  </a>
                  <a href="cart.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-ink hover:bg-paper-alt hover:text-primary-600 transition-colors">
                    <i data-lucide="shopping-bag" class="w-4 h-4 text-ink-muted"></i>
                    Đơn hàng của tôi
                  </a>
                  <a href="wishlist.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-ink hover:bg-paper-alt hover:text-primary-600 transition-colors">
                    <i data-lucide="heart" class="w-4 h-4 text-ink-muted"></i>
                    Món yêu thích
                  </a>
                </div>

                <div class="border-t border-ink/15"></div>

                <button type="button" id="header-logout-btn" class="flex w-full items-center gap-3 px-5 py-3 text-sm text-primary-600 hover:bg-primary-50 transition-colors font-semibold">
                  <i data-lucide="log-out" class="w-4 h-4"></i>
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        `;

        const toggleBtn = container.querySelector("#auth-menu-toggle");
        const dropdown = container.querySelector("#auth-menu-dropdown");
        const logoutBtn = container.querySelector("#header-logout-btn");

        if (toggleBtn && dropdown) {
          toggleBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isHidden = dropdown.classList.contains("invisible");
            dropdown.classList.toggle("invisible", !isHidden);
            dropdown.classList.toggle("opacity-0", !isHidden);
            dropdown.classList.toggle("translate-y-2", !isHidden);
            toggleBtn.setAttribute("aria-expanded", String(isHidden));
          });

          document.addEventListener("click", (e) => {
            if (!container.contains(e.target)) {
              dropdown.classList.add("invisible", "opacity-0", "translate-y-2");
              toggleBtn.setAttribute("aria-expanded", "false");
            }
          });
        }

        if (logoutBtn) {
          logoutBtn.addEventListener("click", () => Auth.logout());
        }
      } else {
        container.innerHTML = `
          <a href="login.html" class="relative p-2 rounded-[2px] border border-transparent hover:border-ink/20 hover:bg-paper-alt transition-colors group inline-flex items-center justify-center" title="Đăng nhập" aria-label="Đăng nhập">
            <i data-lucide="user" class="h-5 w-5 text-ink group-hover:text-primary-600 transition-colors"></i>
            <span class="sr-only">Đăng nhập</span>
          </a>
        `;
      }
    });

    const mobileLoginLink = document.getElementById("mobile-login-link");
    if (mobileLoginLink) {
      const existingLogout = document.getElementById("mobile-logout-link");
      if (existingLogout) existingLogout.remove();

      if (user) {
        const safeName = escapeHtml(user.name);
        const avatarSrc = getSafeAvatarUrl(user.avatar, user.name);

        mobileLoginLink.href = "profile.html";
        mobileLoginLink.innerHTML = `
          <img src="${avatarSrc}" alt="${safeName}" class="w-5 h-5 rounded-[2px] border border-[#181412]/15 object-cover">
          <span class="truncate">${safeName}</span>
        `;

        const logoutLink = document.createElement("button");
        logoutLink.id = "mobile-logout-link";
        logoutLink.type = "button";
        logoutLink.className =
          "w-full text-left p-3 rounded-[2px] text-primary-600 font-medium hover:bg-primary-50 transition-colors flex items-center gap-3";
        logoutLink.innerHTML = `
          <i data-lucide="log-out" class="h-5 w-5"></i>
          Đăng xuất
        `;
        logoutLink.addEventListener("click", () => Auth.logout());
        mobileLoginLink.after(logoutLink);
      } else {
        mobileLoginLink.href = "login.html";
        mobileLoginLink.innerHTML = `
          <i data-lucide="user" class="h-5 w-5 text-primary-600"></i>
          Đăng nhập
        `;
      }
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },
};

window.Auth = Auth;

document.addEventListener("DOMContentLoaded", () => {
  Auth.updateUI();
  window.addEventListener("auth-changed", () => {
    Auth.updateUI();
  });
});
