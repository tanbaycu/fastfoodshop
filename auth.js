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
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=ff5252&color=fff`;
}

function getSafeAvatarUrl(avatar, name) {
  if (typeof avatar === "string" && /^https?:\/\/|^images\//i.test(avatar.trim())) {
    return escapeHtml(avatar.trim());
  }
  return escapeHtml(buildAvatarUrl(name));
}

const Auth = {
  register: function (name, email, password) {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
    const cleanEmail = email.trim().toLowerCase();

    if (users.find((u) => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: "Email đã tồn tại!" };
    }

    const cleanName = name.trim();
    const newUser = {
      id: Date.now().toString(),
      name: cleanName,
      email: cleanEmail,
      password, // Demo client-side only
      phone: "",
      dob: "",
      address: "",
      avatar: buildAvatarUrl(cleanName),
    };

    users.push(newUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(users));
    this.login(cleanEmail, password);

    return { success: true, message: "Đăng ký thành công!" };
  },

  login: function (email, password) {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );

    if (user) {
      const { password: _pwd, ...userWithoutPassword } = user;
      localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(userWithoutPassword)
      );
      window.dispatchEvent(new Event("auth-changed"));
      return { success: true, message: "Đăng nhập thành công!" };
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
    if (window.location.pathname.endsWith("profile.html")) {
      window.location.href = "index.html";
    } else {
      window.location.reload();
    }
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
            <button type="button" id="auth-menu-toggle" class="flex items-center gap-2 focus:outline-none p-1 rounded-[2px] border border-[#181412]/15 hover:border-[#C8232C] bg-[#FFFDFA] transition-all" aria-haspopup="true" aria-expanded="false" aria-label="Tài khoản ${safeName}">
              <img src="${avatarSrc}" alt="${safeName}" class="w-8 h-8 rounded-[2px] border border-[#181412]/15 object-cover">
              <span class="hidden lg:block text-sm font-medium text-[#181412] max-w-[100px] truncate pr-1">${safeName}</span>
              <i data-lucide="chevron-down" class="w-4 h-4 text-[#5E5650] hidden lg:block group-hover:text-[#C8232C] transition-colors"></i>
            </button>

            <div id="auth-menu-dropdown" class="absolute right-0 pt-3 w-64 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 ease-out transform translate-y-2 group-hover:translate-y-0 z-50">
              <div class="bg-[#FFFDFA] rounded-[2px] shadow-[6px_6px_0_0_#181412] border border-[#181412] overflow-hidden">
                <div class="px-5 py-4 border-b border-[#DDD4C6] bg-[#F2EAE0]">
                  <p class="text-sm font-bold text-[#181412] truncate">${safeName}</p>
                  <p class="text-xs font-mono text-[#5E5650] truncate mt-0.5">${safeEmail}</p>
                </div>

                <div class="py-2">
                  <a href="profile.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-[#181412] hover:bg-[#F2EAE0] hover:text-[#C8232C] transition-colors">
                    <i data-lucide="user" class="w-4 h-4 text-[#5E5650]"></i>
                    Hồ sơ của tôi
                  </a>
                  <a href="cart.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-[#181412] hover:bg-[#F2EAE0] hover:text-[#C8232C] transition-colors">
                    <i data-lucide="shopping-bag" class="w-4 h-4 text-[#5E5650]"></i>
                    Đơn hàng của tôi
                  </a>
                  <a href="wishlist.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-[#181412] hover:bg-[#F2EAE0] hover:text-[#C8232C] transition-colors">
                    <i data-lucide="heart" class="w-4 h-4 text-[#5E5650]"></i>
                    Món yêu thích
                  </a>
                </div>

                <div class="border-t border-[#DDD4C6]"></div>

                <button type="button" id="header-logout-btn" class="flex w-full items-center gap-3 px-5 py-3 text-sm text-[#C8232C] hover:bg-[#FBE9EA] transition-colors font-semibold">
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
          <a href="login.html" class="relative p-2 rounded-[2px] border border-transparent hover:border-[#181412]/20 hover:bg-[#F2EAE0] transition-colors group inline-flex items-center justify-center" title="Đăng nhập" aria-label="Đăng nhập">
            <i data-lucide="user" class="h-5 w-5 text-[#181412] group-hover:text-[#C8232C] transition-colors"></i>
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
          "w-full text-left p-3 rounded-[2px] text-[#C8232C] font-medium hover:bg-[#FBE9EA] transition-colors flex items-center gap-3";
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
