/**
 * Auth.js - Handles client-side authentication using LocalStorage
 * Developed for Mon Ngon Express by tanbaycu
 */

const AUTH_KEY = "monngon_users";
const CURRENT_USER_KEY = "monngon_current_user";

const Auth = {
  // Register a new user
  register: function (name, email, password) {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");

    // Check if email already exists
    if (users.find((u) => u.email === email)) {
      return { success: false, message: "Email đã tồn tại!" };
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // In a real app, never store passwords in plain text!
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ff5252&color=fff`,
    };

    users.push(newUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(users));

    // Auto login after register
    this.login(email, password);

    return { success: true, message: "Đăng ký thành công!" };
  },

  // Login user
  login: function (email, password) {
    const users = JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
    const user = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (user) {
      // Don't store password in session
      const { password, ...userWithoutPassword } = user;
      localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(userWithoutPassword),
      );
      window.dispatchEvent(new Event("auth-changed"));
      return { success: true, message: "Đăng nhập thành công!" };
    }

    return { success: false, message: "Email hoặc mật khẩu không đúng!" };
  },

  // Logout user
  logout: function () {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.dispatchEvent(new Event("auth-changed"));
    window.location.reload();
  },

  // Get current user
  getCurrentUser: function () {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  },

  // Check if logged in
  isLoggedIn: function () {
    return !!localStorage.getItem(CURRENT_USER_KEY);
  },

  // Update UI based on auth state
  updateUI: function () {
    const user = this.getCurrentUser();
    const headers = document.querySelectorAll("header");

    headers.forEach((header) => {
      // Find the user action area (usually containing search, cart icons)
      // We look for the container of the user icon
      const userIconBtn = header
        .querySelector('button i[data-lucide="user"], button svg.lucide-user')
        ?.closest("button");
      const actionContainer = userIconBtn?.parentElement;

      if (!actionContainer) return;

      // Remove existing auth elements to prevent duplicates
      const existingAuthMenu = document.getElementById("auth-menu");
      if (existingAuthMenu) existingAuthMenu.remove();

      if (user) {
        // Logged In State
        if (userIconBtn) {
          // Replace user icon with avatar button
          const userMenuHTML = `
            <div class="relative group" id="auth-menu">
              <button class="flex items-center gap-2 focus:outline-none p-1 rounded-full border-2 border-transparent hover:border-primary-100 transition-all">
                <img src="${user.avatar}" alt="${user.name}" class="w-8 h-8 rounded-full border border-gray-200">
                <span class="hidden lg:block text-sm font-medium text-gray-700 max-w-[100px] truncate">${user.name}</span>
                <i data-lucide="chevron-down" class="w-4 h-4 text-gray-400 hidden lg:block group-hover:text-gray-600 transition-colors"></i>
              </button>
              
              <!-- Dropdown Menu with Bridge and Transitions -->
              <div class="absolute right-0 pt-4 w-64 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-300 ease-in-out transform translate-y-2 group-hover:translate-y-0 z-50">
                <div class="bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden">
                  <div class="px-5 py-4 border-b border-gray-50 bg-gray-50/50">
                    <p class="text-sm font-bold text-gray-800">${user.name}</p>
                    <p class="text-xs text-gray-500 truncate mt-0.5">${user.email}</p>
                  </div>
                  
                  <div class="py-2">
                    <a href="profile.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors group/item relative">
                      <i data-lucide="user" class="w-4 h-4 text-gray-400 group-hover/item:text-primary-500 transition-colors"></i>
                      Hồ sơ của tôi
                    </a>
                    <a href="cart.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors group/item">
                      <i data-lucide="shopping-bag" class="w-4 h-4 text-gray-400 group-hover/item:text-primary-500 transition-colors"></i>
                      Đơn hàng của tôi
                    </a>
                    <a href="wishlist.html" class="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors group/item">
                      <i data-lucide="heart" class="w-4 h-4 text-gray-400 group-hover/item:text-primary-500 transition-colors"></i>
                      Món yêu thích
                    </a>
                  </div>
                  
                  <div class="border-t border-gray-100 my-1"></div>
                  
                  <button onclick="Auth.logout()" class="flex w-full items-center gap-3 px-5 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                    Đăng xuất
                  </button>
                </div>
              </div>
            </div>
          `;

          // Check if we already inserted the menu, if not, replace the button
          if (!document.getElementById("auth-menu")) {
            userIconBtn.outerHTML = userMenuHTML;
          }
        }
      } else {
        // Logged Out State
        if (userIconBtn) {
          // Make sure it's a link to login or has click handler
          // We'll replace the button with an anchor tag that looks like the button
          // customized to user request: "click icon -> go to login"

          if (
            userIconBtn.tagName !== "A" ||
            !userIconBtn.href.includes("login.html")
          ) {
            const loginLink = document.createElement("a");
            loginLink.href = "login.html";
            loginLink.className =
              "relative p-2 rounded-full hover:bg-gray-100 transition-colors group inline-block";
            loginLink.title = "Đăng nhập";
            loginLink.innerHTML = `
               <i data-lucide="user" class="h-5 w-5 text-gray-700 group-hover:text-primary-600 transition-colors"></i>
               <span class="sr-only">Đăng nhập</span>
             `;

            // Force navigation on click just in case
            loginLink.addEventListener("click", (e) => {
              e.stopPropagation(); // Stop bubbling
            });

            userIconBtn.replaceWith(loginLink);
          }
        }
      }
    });

    // Mobile Menu Update Logic
    const mobileLoginLink = document.getElementById("mobile-login-link");
    if (mobileLoginLink) {
      if (user) {
        // If logged in, replace "Login" with User Info & Add Logout
        // Remove existing logout link if any to avoid duplicates
        const existingLogout = document.getElementById("mobile-logout-link");
        if (existingLogout) existingLogout.remove();

        mobileLoginLink.href = "#";
        mobileLoginLink.innerHTML = `
          <img src="${user.avatar}" alt="${user.name}" class="w-5 h-5 rounded-full">
          <span class="truncate">${user.name}</span>
        `;

        const logoutLink = document.createElement("a");
        logoutLink.id = "mobile-logout-link";
        logoutLink.href = "#";
        logoutLink.className =
          "p-3 rounded-md text-red-600 font-medium hover:bg-red-50 transition-colors flex items-center gap-3";
        logoutLink.innerHTML = `
          <i data-lucide="log-out" class="h-5 w-5"></i>
          Đăng xuất
        `;
        logoutLink.onclick = (e) => {
          e.preventDefault();
          Auth.logout();
        };

        mobileLoginLink.after(logoutLink);
      } else {
        // If logged out
        mobileLoginLink.href = "login.html";
        mobileLoginLink.innerHTML = `
          <i data-lucide="user" class="h-5 w-5 text-primary-500"></i>
          Đăng nhập
        `;
        const logoutLink = document.getElementById("mobile-logout-link");
        if (logoutLink) logoutLink.remove();
      }
    }

    // Re-init generic icons
    if (window.lucide) window.lucide.createIcons();
  },
};

// Initialize on load
document.addEventListener("DOMContentLoaded", () => {
  Auth.updateUI();

  // Listen for auth changes
  window.addEventListener("auth-changed", () => {
    Auth.updateUI();
  });
});
