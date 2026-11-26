/**
 * Món Ngon Express — Real-Time Delivery Simulation & Leaflet Map Engine
 * Pure client-side Haversine, OSRM routing with curved Saigon street fallback,
 * animated shipper telemetry, order state persistence, and driver chat AI.
 */
(function () {
  "use strict";

  const KITCHENS = [
    {
      id: "hcm-q1",
      name: "Bếp Trung tâm Quận 1",
      shortName: "Bếp Q.1",
      address: "118 Lê Lợi, P. Bến Thành, Quận 1, TP.HCM",
      coords: [10.7728, 106.6989],
      prepMinutes: 7,
      phone: "1900 1234"
    },
    {
      id: "hcm-bt",
      name: "Bếp Bình Thạnh — Vinhomes",
      shortName: "Bếp Bình Thạnh",
      address: "208 Nguyễn Hữu Cảnh, P. 22, Bình Thạnh, TP.HCM",
      coords: [10.7936, 106.7212],
      prepMinutes: 8,
      phone: "1900 1234"
    },
    {
      id: "hcm-q10",
      name: "Bếp Quận 10 — Tô Hiến Thành",
      shortName: "Bếp Q.10",
      address: "268 Lý Thường Kiệt, P. 14, Quận 10, TP.HCM",
      coords: [10.7722, 106.6596],
      prepMinutes: 8,
      phone: "1900 1234"
    },
    {
      id: "hcm-q7",
      name: "Bếp Phú Mỹ Hưng — Quận 7",
      shortName: "Bếp Q.7",
      address: "101 Tôn Dật Tiên, P. Tân Phú, Quận 7, TP.HCM",
      coords: [10.7289, 106.7186],
      prepMinutes: 9,
      phone: "1900 1234"
    }
  ];

  const PRESETS = [
    {
      id: "nguyen-hue",
      label: "Phố đi bộ Nguyễn Huệ",
      address: "68 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM",
      coords: [10.7745, 106.7038]
    },
    {
      id: "ben-thanh",
      label: "Chợ Bến Thành",
      address: "Cửa Nam Chợ Bến Thành, P. Bến Thành, Quận 1, TP.HCM",
      coords: [10.7721, 106.6983]
    },
    {
      id: "landmark-81",
      label: "Landmark 81",
      address: "720A Điện Biên Phủ, P. 22, Bình Thạnh, TP.HCM",
      coords: [10.7950, 106.7218]
    },
    {
      id: "bach-khoa",
      label: "ĐH Bách Khoa Q.10",
      address: "268 Lý Thường Kiệt, P. 14, Quận 10, TP.HCM",
      coords: [10.7726, 106.6579]
    },
    {
      id: "crescent-mall",
      label: "Crescent Mall Q.7",
      address: "101 Tôn Dật Tiên, Tân Phú, Quận 7, TP.HCM",
      coords: [10.7294, 106.7192]
    },
    {
      id: "tan-dinh",
      label: "Nhà thờ Tân Định Q.3",
      address: "289 Hai Bà Trưng, P. Võ Thị Sáu, Quận 3, TP.HCM",
      coords: [10.7890, 106.6908]
    }
  ];

  const DRIVERS = [
    {
      id: "drv-minh",
      name: "Nguyễn Văn Minh",
      initials: "VM",
      phone: "0903 842 119",
      vehicle: "Honda Winner X — Đỏ Đen",
      plate: "59-G2 684.29",
      rating: "4.96",
      trips: "2.480+",
      badge: "Tài xế 5 sao"
    },
    {
      id: "drv-hung",
      name: "Trần Quốc Hưng",
      initials: "QH",
      phone: "0938 519 704",
      vehicle: "Yamaha Exciter 155 — Đen Nhám",
      plate: "59-X3 412.85",
      rating: "4.94",
      trips: "1.920+",
      badge: "Giao nhanh"
    },
    {
      id: "drv-tuan",
      name: "Phạm Anh Tuấn",
      initials: "AT",
      phone: "0912 337 945",
      vehicle: "Honda AirBlade 160 — Xám Xi Măng",
      plate: "59-C1 739.10",
      rating: "4.98",
      trips: "3.150+",
      badge: "Đối tác Vàng"
    }
  ];

  const STAGES = [
    {
      code: 0,
      key: "confirmed",
      label: "Đã xác nhận",
      shortLabel: "Xác nhận",
      description: "Đơn đã chuyển thẳng tới Bếp trung tâm gần bạn nhất."
    },
    {
      code: 1,
      key: "preparing",
      label: "Bếp đang chế biến",
      shortLabel: "Chế biến",
      description: "Đầu bếp đang hoàn thiện món nóng giòn & đóng hộp giữ nhiệt."
    },
    {
      code: 2,
      key: "picking_up",
      label: "Tài xế đang nhận món",
      shortLabel: "Nhận món",
      description: "Tài xế đã có mặt tại quầy Bếp để kiểm tra túi niêm phong."
    },
    {
      code: 3,
      key: "delivering",
      label: "Đang giao đến bạn",
      shortLabel: "Đang giao",
      description: "Tài xế đang di chuyển trên tuyến đường ngắn nhất tới điểm ghim."
    },
    {
      code: 4,
      key: "delivered",
      label: "Giao thành công",
      shortLabel: "Hoàn tất",
      description: "Đơn hàng đã giao tận tay. Chúc bạn ngon miệng cùng Món Ngon Express!"
    }
  ];

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 100) / 100;
  }

  function findNearestKitchen(lat, lng) {
    let best = KITCHENS[0];
    let minKm = Infinity;
    for (let i = 0; i < KITCHENS.length; i++) {
      const k = KITCHENS[i];
      const km = haversineKm(lat, lng, k.coords[0], k.coords[1]);
      if (km < minKm) {
        minKm = km;
        best = k;
      }
    }
    return { kitchen: best, distanceKm: Math.max(0.4, minKm) };
  }

  function calculateDistanceDeliveryFee(distanceKm, subtotal, method, priority) {
    if (method === "pickup") return 0;
    const threshold = window.MNE_FREE_SHIPPING_THRESHOLD || 200000;
    const dist = typeof distanceKm === "number" && !Number.isNaN(distanceKm) ? distanceKm : 1.2;
    let baseFee = 0;
    if (subtotal < threshold) {
      if (dist <= 3) baseFee = 15000;
      else if (dist <= 6) baseFee = 20000;
      else baseFee = 26000;
    }
    const expressAdd = priority === "express" ? 10000 : 0;
    return baseFee + expressAdd;
  }

  function estimateEtaMinutes(distanceKm, priority, prepMinutes) {
    const prep = typeof prepMinutes === "number" ? prepMinutes : 7;
    const dist = Math.max(0.4, Number(distanceKm) || 1.2);
    const travelSpeedKmH = priority === "express" ? 28 : 22;
    const travelMins = Math.max(4, Math.ceil((dist / travelSpeedKmH) * 60));
    const total = prep + travelMins;
    return priority === "express" ? Math.max(10, Math.round(total * 0.78)) : total;
  }

  function buildFallbackStreetRoute(fromCoords, toCoords) {
    const [lat1, lng1] = fromCoords;
    const [lat2, lng2] = toCoords;
    const steps = 16;
    const coords = [];
    const dLat = lat2 - lat1;
    const dLng = lng2 - lng1;
    const perpLat = -dLng * 0.16;
    const perpLng = dLat * 0.16;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Smooth S-curve along Saigon arterial blocks
      const wave = Math.sin(t * Math.PI) * Math.cos(t * Math.PI * 0.5);
      const zig = i === 0 || i === steps ? 0 : Math.sin(t * Math.PI * 3) * 0.00028;
      coords.push([
        Number((lat1 + dLat * t + perpLat * wave + zig).toFixed(6)),
        Number((lng1 + dLng * t + perpLng * wave - zig * 0.7).toFixed(6))
      ]);
    }
    const rawKm = haversineKm(lat1, lng1, lat2, lng2);
    const streetKm = Math.max(0.5, Math.round(rawKm * 1.24 * 100) / 100);
    return {
      coords: coords,
      distanceKm: streetKm,
      durationMin: Math.max(5, Math.ceil((streetKm / 24) * 60)),
      source: "fallback"
    };
  }

  async function fetchStreetRoute(fromCoords, toCoords) {
    const url =
      "https://router.project-osrm.org/route/v1/driving/" +
      fromCoords[1] + "," + fromCoords[0] + ";" +
      toCoords[1] + "," + toCoords[0] +
      "?overview=full&geometries=geojson";

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3200) : null;

    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error("OSRM HTTP " + res.status);
      const data = await res.json();
      const route = data && data.routes && data.routes[0];
      if (!route || !route.geometry || !Array.isArray(route.geometry.coordinates) || route.geometry.coordinates.length < 2) {
        throw new Error("Invalid OSRM geometry");
      }
      const latLngs = route.geometry.coordinates.map((pt) => [pt[1], pt[0]]);
      const distanceKm = Math.max(0.4, Math.round((route.distance / 1000) * 100) / 100);
      const durationMin = Math.max(4, Math.ceil(route.duration / 60));
      return { coords: latLngs, distanceKm, durationMin, source: "osrm" };
    } catch (_) {
      if (timer) clearTimeout(timer);
      return buildFallbackStreetRoute(fromCoords, toCoords);
    }
  }

  function getTileUrl() {
    return "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  }

  function createTileLayer(L) {
    return L.tileLayer(getTileUrl(), {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    });
  }

  function createMarkerIcon(L, type, label) {
    const safeLabel = window.escapeHtml ? window.escapeHtml(label || "") : (label || "");
    if (type === "kitchen") {
      return L.divIcon({
        className: "mne-map-marker mne-kitchen-marker",
        iconSize: [38, 38],
        iconAnchor: [19, 34],
        html:
          '<div class="relative flex flex-col items-center">' +
          '<div class="w-9 h-9 rounded-[2px] bg-[#1E4D3B] text-[#FAF6F0] border-2 border-[#FAF6F0] shadow-lg flex items-center justify-center font-mono text-[10px] font-bold tracking-wider">BẾP</div>' +
          (safeLabel ? '<span class="mt-1 px-1.5 py-0.5 bg-[#181412] text-[#FAF6F0] text-[9px] font-mono uppercase tracking-wider rounded-[2px] whitespace-nowrap shadow">' + safeLabel + "</span>" : "") +
          "</div>"
      });
    }
    if (type === "dropoff") {
      return L.divIcon({
        className: "mne-map-marker mne-dropoff-marker",
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        html:
          '<div class="relative flex items-center justify-center w-10 h-10">' +
          '<span class="mne-radar-ping"></span>' +
          '<span class="relative z-10 w-7 h-7 rounded-full bg-[#C8232C] text-[#FAF6F0] border-2 border-[#FAF6F0] shadow-lg flex items-center justify-center font-mono text-[10px] font-bold">BẠN</span>' +
          (safeLabel ? '<span class="absolute top-9 px-1.5 py-0.5 bg-[#C8232C] text-[#FAF6F0] text-[9px] font-mono uppercase tracking-wider rounded-[2px] whitespace-nowrap shadow">' + safeLabel + "</span>" : "") +
          "</div>"
      });
    }
    // Shipper bike marker
    return L.divIcon({
      className: "mne-map-marker mne-shipper-marker",
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      html:
        '<div class="relative flex items-center justify-center w-11 h-11">' +
        '<span class="w-10 h-10 rounded-full bg-[#181412] text-[#FAF6F0] border-2 border-[#C8232C] shadow-xl flex items-center justify-center" title="Tài xế đang giao">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>' +
        "</span>" +
        "</div>"
    });
  }

  function mapStatusToStage(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("hủy") || s.includes("huỷ")) return -1;
    if (s.includes("hoàn tất") || s.includes("thành công") || s.includes("đã giao")) return 4;
    if (s.includes("đang giao")) return 3;
    if (s.includes("nhận món") || s.includes("tài xế")) return 2;
    if (s.includes("chế biến") || s.includes("chuẩn bị")) return 1;
    return 0;
  }

  function pickDeterministicDriver(orderId) {
    const str = String(orderId || "MNE");
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return DRIVERS[hash % DRIVERS.length];
  }

  function enrichOrder(raw) {
    if (!raw || typeof raw !== "object") return null;
    const order = Object.assign({}, raw);
    const dropoffCoords =
      Array.isArray(order.dropoffCoords) && order.dropoffCoords.length === 2
        ? [Number(order.dropoffCoords[0]), Number(order.dropoffCoords[1])]
        : PRESETS[0].coords.slice();
    const nearest = findNearestKitchen(dropoffCoords[0], dropoffCoords[1]);
    const kitchen =
      (order.kitchen && order.kitchen.coords && order.kitchen) ||
      (order.kitchenId && KITCHENS.find((k) => k.id === order.kitchenId)) ||
      nearest.kitchen;

    const distanceKm =
      typeof order.distanceKm === "number" && order.distanceKm > 0
        ? order.distanceKm
        : haversineKm(kitchen.coords[0], kitchen.coords[1], dropoffCoords[0], dropoffCoords[1]);

    const priority = order.priority === "express" ? "express" : "standard";
    const etaMinutes =
      typeof order.etaMinutes === "number" && order.etaMinutes > 0
        ? order.etaMinutes
        : estimateEtaMinutes(distanceKm, priority, kitchen.prepMinutes);

    const driver = order.driver && order.driver.name ? order.driver : pickDeterministicDriver(order.id);
    const stageIndex =
      typeof order.stageIndex === "number" ? order.stageIndex : mapStatusToStage(order.status);

    order.dropoffCoords = dropoffCoords;
    order.dropoffLabel = order.dropoffLabel || PRESETS[0].label;
    order.address = order.address || PRESETS[0].address;
    order.kitchenId = kitchen.id;
    order.kitchen = kitchen;
    order.distanceKm = Math.max(0.4, Number(distanceKm.toFixed(2)));
    order.priority = priority;
    order.etaMinutes = etaMinutes;
    order.driver = driver;
    order.driverTip = Number(order.driverTip) || 0;
    order.stageIndex = stageIndex;
    order.status =
      stageIndex === -1
        ? "Đã hủy"
        : (STAGES[stageIndex] && STAGES[stageIndex].label) || order.status || STAGES[0].label;
    order.createdAt = order.createdAt || order.date || new Date().toISOString();

    if (!Array.isArray(order.chatMessages) || order.chatMessages.length === 0) {
      order.chatMessages = [
        {
          id: "msg-init-1",
          sender: "driver",
          text:
            "Chào bạn, mình là " +
            driver.name +
            ". Mình đã nhận đơn " +
            order.id +
            " tại " +
            kitchen.shortName +
            " và đang giữ hộp giữ nhiệt cẩn thận!",
          time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
        }
      ];
    }

    return order;
  }

  function safeParseJson(str, fallback) {
    try {
      const val = JSON.parse(str);
      return val === null || val === undefined ? fallback : val;
    } catch (_) {
      return fallback;
    }
  }

  function getOrders() {
    const history = safeParseJson(localStorage.getItem("orderHistory") || "[]", []);
    const list = Array.isArray(history) ? history.slice() : [];
    const last = safeParseJson(localStorage.getItem("lastOrder") || "null", null);
    if (last && last.id && !list.some((o) => o && o.id === last.id)) {
      list.unshift(last);
    }
    return list.map(enrichOrder).filter(Boolean);
  }

  function upsertOrder(order) {
    const enriched = enrichOrder(order);
    if (!enriched || !enriched.id) return null;

    const history = safeParseJson(localStorage.getItem("orderHistory") || "[]", []);
    const arr = Array.isArray(history) ? history.slice() : [];
    const idx = arr.findIndex((o) => o && o.id === enriched.id);
    if (idx >= 0) {
      arr[idx] = enriched;
    } else {
      arr.unshift(enriched);
    }
    localStorage.setItem("orderHistory", JSON.stringify(arr.slice(0, 30)));

    const last = safeParseJson(localStorage.getItem("lastOrder") || "null", null);
    if (!last || last.id === enriched.id || idx <= 0) {
      localStorage.setItem("lastOrder", JSON.stringify(enriched));
    }

    try {
      window.dispatchEvent(new CustomEvent("mne:order-updated", { detail: enriched }));
    } catch (_) {}
    return enriched;
  }

  function getOrderById(id) {
    const orders = getOrders();
    if (id) {
      const found = orders.find((o) => String(o.id).toUpperCase() === String(id).trim().toUpperCase());
      if (found) return found;
    }
    return orders[0] || null;
  }

  function getActiveOrder() {
    const orders = getOrders();
    return (
      orders.find(
        (o) =>
          o.deliveryMethod !== "pickup" &&
          typeof o.stageIndex === "number" &&
          o.stageIndex >= 0 &&
          o.stageIndex < 4
      ) || null
    );
  }

  function createDemoOrder(options) {
    const opts = options || {};
    const preset =
      PRESETS.find((p) => p.id === opts.presetId) || PRESETS[0];
    const stageIndex = typeof opts.stageIndex === "number" ? opts.stageIndex : 3;
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const id = opts.id || "MNE-" + randomCode;
    const subtotal = 155000;
    const nearest = findNearestKitchen(preset.coords[0], preset.coords[1]);
    const priority = opts.priority || "express";
    const shippingFee = calculateDistanceDeliveryFee(nearest.distanceKm, subtotal, "delivery", priority);
    const tip = Number(opts.driverTip) || 10000;

    const demo = enrichOrder({
      id: id,
      customerName: "Khách Trải Nghiệm",
      phone: "0909 123 456",
      address: preset.address,
      dropoffCoords: preset.coords.slice(),
      dropoffLabel: preset.label,
      kitchenId: nearest.kitchen.id,
      kitchen: nearest.kitchen,
      distanceKm: nearest.distanceKm,
      priority: priority,
      etaMinutes: estimateEtaMinutes(nearest.distanceKm, priority, nearest.kitchen.prepMinutes),
      deliveryMethod: "delivery",
      method: "banking",
      subtotal: subtotal,
      shippingFee: shippingFee,
      driverTip: tip,
      discount: 0,
      total: subtotal + shippingFee + tip,
      stageIndex: stageIndex,
      status: STAGES[stageIndex] ? STAGES[stageIndex].label : STAGES[3].label,
      date: new Date().toISOString(),
      items: [
        {
          id: "com-chien-hai-san",
          name: "Cơm chiên hải sản",
          price: 65000,
          basePrice: 65000,
          quantity: 2,
          totalPrice: 130000,
          size: "Thường",
          extras: [],
          category: "com",
          image: "images/com/com-chien-hai-san-1.jpg"
        },
        {
          id: "banh-flan",
          name: "Bánh Flan Caramen",
          price: 25000,
          basePrice: 25000,
          quantity: 1,
          totalPrice: 25000,
          size: "Thường",
          extras: [],
          category: "trang-mieng",
          image: "images/desserts/banh-flan-1.jpg"
        }
      ]
    });

    return upsertOrder(demo);
  }

  function getDriverAutoReply(userText, order) {
    const msg = String(userText || "").toLowerCase();
    const o = enrichOrder(order) || {};
    const driverName = (o.driver && o.driver.name) || "tài xế";
    const remainingKm = Math.max(0.2, Number(o.remainingKm || o.distanceKm || 0.8)).toFixed(1);

    if (msg.includes("cổng") || msg.includes("tới") || msg.includes("gọi")) {
      return (
        "Dạ OK bạn nha! Khi tới cổng " +
        (o.dropoffLabel || "điểm hẹn") +
        " mình sẽ bấm gọi liền vào số của bạn để khỏi chờ lâu."
      );
    }
    if (msg.includes("đũa") || msg.includes("tương") || msg.includes("ớt") || msg.includes("gia vị")) {
      return "Dạ mình đã check kỹ với Bếp trước khi rời quầy — có đầy đủ đũa muỗng, khăn giấy và thêm tương ớt riêng cho bạn luôn rồi ạ!";
    }
    if (msg.includes("sảnh") || msg.includes("lễ tân") || msg.includes("bảo vệ") || msg.includes("treo")) {
      return "Dạ rõ luôn bạn ơi! Mình sẽ gửi gọn gàng tại bàn lễ tân/sảnh và chụp ảnh gửi xác nhận liền cho bạn.";
    }
    if (msg.includes("bao lâu") || msg.includes("đâu rồi") || msg.includes("nhanh")) {
      return (
        "Mình (" +
        driverName +
        ") đang cách bạn khoảng " +
        remainingKm +
        " km nữa thôi, đường khá thoáng — dự kiến vài phút nữa là tới ngay!"
      );
    }
    return (
      "Dạ mình đã nhận lời nhắn rồi ạ! Món vẫn đang được giữ nóng trong túi chuyên dụng, cách bạn khoảng " +
      remainingKm +
      " km nữa thôi."
    );
  }

  const _activeMaps = new Set();
  const _activeIntervals = new Set();

  function registerMap(mapInstance) {
    if (mapInstance && typeof mapInstance.remove === "function") {
      _activeMaps.add(mapInstance);
    }
    return mapInstance;
  }

  function registerInterval(id) {
    if (id !== null && id !== undefined) {
      _activeIntervals.add(id);
    }
    return id;
  }

  function cleanupAll() {
    _activeIntervals.forEach((id) => {
      try {
        clearInterval(id);
      } catch (_) {}
    });
    _activeIntervals.clear();

    _activeMaps.forEach((map) => {
      try {
        if (map && typeof map.remove === "function") {
          map.remove();
        }
      } catch (_) {}
    });
    _activeMaps.clear();
  }

  window.addEventListener("beforeunload", cleanupAll);

  window.MNE_DELIVERY = {
    KITCHENS: KITCHENS,
    PRESETS: PRESETS,
    DRIVERS: DRIVERS,
    STAGES: STAGES,
    haversineKm: haversineKm,
    findNearestKitchen: findNearestKitchen,
    calculateDistanceDeliveryFee: calculateDistanceDeliveryFee,
    estimateEtaMinutes: estimateEtaMinutes,
    fetchStreetRoute: fetchStreetRoute,
    buildFallbackStreetRoute: buildFallbackStreetRoute,
    getTileUrl: getTileUrl,
    createTileLayer: createTileLayer,
    createMarkerIcon: createMarkerIcon,
    mapStatusToStage: mapStatusToStage,
    enrichOrder: enrichOrder,
    getOrders: getOrders,
    getOrderById: getOrderById,
    getActiveOrder: getActiveOrder,
    upsertOrder: upsertOrder,
    createDemoOrder: createDemoOrder,
    getDriverAutoReply: getDriverAutoReply,
    registerMap: registerMap,
    registerInterval: registerInterval,
    cleanupAll: cleanupAll
  };
})();
