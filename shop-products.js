// Convenience Store Product Database
const shopProducts = {
  // Gia vị độc quyền
  "nuoc-cham-bun-cha": {
    name: "Nước Chấm Bún Chả (500ml)",
    price: 45000,
    originalPrice: 55000,
    badge: "hot",
    image:
      "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?q=80&w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?q=80&w=800&auto=format&fit=crop",
    ],
    category: "gia-vi",
    description:
      "Nước chấm pha sẵn chuẩn vị Hà Nội, chỉ cần hâm nóng là dùng được ngay.",
    longDescription: `
      <p class="mb-4"><strong>Nước Chấm Bún Chả Gia Truyền (500ml)</strong> được pha chế theo công thức độc quyền của bếp trưởng Món Ngon Express.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Hương vị cân bằng:</strong> Kết hợp nước mắm cốt nhĩ Phú Quốc, giấm gạo lên men tự nhiên và đường phèn thanh dịu.</li>
        <li><strong>Tiện lợi tối đa:</strong> Chỉ cần làm ấm 1 phút là có ngay bát nước chấm tròn vị dùng kèm bún chả, nem rán hoặc các món nướng.</li>
      </ul>
    `,
    ingredients: [
      "Nước mắm cốt nhĩ nguyên chất",
      "Giấm gạo lên men tự nhiên",
      "Đường phèn, tỏi Lý Sơn, ớt tươi",
      "Nước tinh khiết thanh trùng",
    ],
    rating: 4.9,
    reviewCount: 230,
    tags: ["bestseller"],
    stock: 50,
    expiry: "3 tháng",
    options: {
      sizes: [{ name: "Chai 500ml", price: 0 }],
      extras: [
        { name: "Thêm túi đồ chua ăn kèm", price: 10000 },
        { name: "Đóng gói chống sốc quà biếu", price: 5000 },
      ],
    },
  },
  "sot-uop-thit": {
    name: "Sốt Ướp Thịt Nướng (Chai 300g)",
    price: 55000,
    originalPrice: 65000,
    badge: null,
    image:
      "https://file.hstatic.net/200000700229/article/thit-xien-nuong_6a7113b291e94d46857cfa384a641f80.jpg?q=80&w=800&auto=format&fit=crop",
    images: [
      "https://file.hstatic.net/200000700229/article/thit-xien-nuong_6a7113b291e94d46857cfa384a641f80.jpg?q=80&w=800&auto=format&fit=crop",
    ],
    category: "gia-vi",
    description: "Sốt ướp thịt nướng than hoa đậm đà, màu đẹp tự nhiên.",
    longDescription: `
      <p class="mb-4"><strong>Sốt Ướp Thịt Nướng (300g)</strong> giúp bạn dễ dàng tái hiện món sườn nướng cơm tấm hay chả nướng thơm lừng ngay tại bếp nhà.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Nguyên liệu tự nhiên:</strong> Sả băm, hành tím, tỏi, mật ong rừng và dầu điều tạo màu cánh gián bắt mắt.</li>
        <li><strong>Dễ sử dụng:</strong> 1 chai 300g đủ ướp cho 2kg thịt heo, gà hoặc hải sản nướng BBQ.</li>
      </ul>
    `,
    ingredients: [
      "Mật ong hoa nhãn, dầu hào",
      "Sả tươi, hành tím, tỏi băm",
      "Nước mắm cốt, tiêu đen xay",
      "Dầu điều màu tự nhiên",
    ],
    rating: 4.8,
    reviewCount: 156,
    tags: [],
    stock: 35,
    expiry: "6 tháng",
    options: {
      sizes: [{ name: "Chai 300g", price: 0 }],
      extras: [
        { name: "Thêm cọ phết sốt silicon", price: 15000 },
        { name: "Gói mè rang thơm", price: 5000 },
      ],
    },
  },

  // Thực phẩm sơ chế (Cấp đông)
  "nem-cua-be-hop": {
    name: "Nem Cua Bể (Hộp 10 Cái)",
    price: 180000,
    originalPrice: 210000,
    badge: "hot",
    image: "images/shop/nem-cua-be-hop.jpg",
    images: ["images/shop/nem-cua-be-hop.jpg"],
    category: "so-che",
    description:
      "Nem cua bể vuông, vỏ giòn rụm, nhân tôm cua đầy đặn. Cấp đông giữ nguyên vị.",
    longDescription: `
      <p class="mb-4"><strong>Nem Cua Bể Hải Phòng</strong> gói vuông truyền thống, cấp đông nhanh giúp giữ trọn vị ngọt tươi của thịt cua bể và tôm sú.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Nhân đầy đặn:</strong> Thịt cua bể xé sợi, tôm tươi, thịt nạc vai, nấm hương, mộc nhĩ và miến dong.</li>
        <li><strong>Chế biến nhanh:</strong> Không cần rã đông lâu, chiên lửa vừa hoặc dùng nồi chiên không dầu 12-15 phút là vàng giòn.</li>
      </ul>
    `,
    ingredients: [
      "Thịt cua bể tươi, tôm sú",
      "Thịt nạc vai heo, trứng gà",
      "Nấm hương, mộc nhĩ, miến dong",
      "Bánh đa nem giòn đặc biệt",
    ],
    rating: 5.0,
    reviewCount: 89,
    tags: ["bestseller"],
    stock: 12,
    expiry: "1 tháng (đông)",
    options: {
      sizes: [{ name: "Hộp 10 cái", price: 0 }],
      extras: [
        { name: "Kèm chai nước chấm pha sẵn 250ml", price: 25000 },
        { name: "Túi giữ nhiệt giao hàng", price: 10000 },
      ],
    },
  },
  "cha-vien-nuong": {
    name: "Chả Viên Nướng Sẵn (500g)",
    price: 150000,
    originalPrice: 175000,
    badge: null,
    image:
      "https://images.unsplash.com/photo-1594834749740-74b3f6764be4?q=80&w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1594834749740-74b3f6764be4?q=80&w=800&auto=format&fit=crop",
    ],
    category: "so-che",
    description:
      "Chả viên nướng than hoa chín tới, cấp đông nhanh. Chỉ cần nướng lại 5 phút.",
    longDescription: `
      <p class="mb-4"><strong>Chả Viên Nướng Sẵn (500g)</strong> làm từ thịt nạc vai dăm xay quết dẻo, ướp hành tím và nướng thơm trên than hoa.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Chuẩn vị Hà Nội:</strong> Viên chả mềm mọng, cháy cạnh vừa phải, thơm mùi than hoa tự nhiên.</li>
        <li><strong>Tiện lợi:</strong> Hâm nóng 5 phút bằng nồi chiên không dầu hoặc áp chảo trước khi dùng.</li>
      </ul>
    `,
    ingredients: [
      "Thịt nạc vai dăm tươi",
      "Hành tím, tỏi, nước mắm cốt",
      "Nước hàng thắng thủ công, tiêu xay",
    ],
    rating: 4.7,
    reviewCount: 45,
    tags: [],
    stock: 25,
    expiry: "1 tháng (đông)",
    options: {
      sizes: [{ name: "Gói 500g", price: 0 }],
      extras: [
        { name: "Kèm chai nước chấm pha sẵn 250ml", price: 25000 },
        { name: "Đóng gói hút chân không", price: 0 },
      ],
    },
  },

  // Đồ khô & Đóng hộp
  "bun-kho": {
    name: "Bún Khô Hà Nội (Gói 1kg)",
    price: 40000,
    originalPrice: 48000,
    badge: null,
    image: "images/shop/bun-kho.jpg",
    images: ["images/shop/bun-kho.jpg"],
    category: "do-kho",
    description:
      "Bún khô sợi nhỏ, dai ngon, không hàn the. Thích hợp để tích trữ.",
    longDescription: `
      <p class="mb-4"><strong>Bún Khô Hà Nội (1kg)</strong> làm từ 100% gạo tẻ ngon chọn lọc, phơi khô tự nhiên giữ trọn độ dai và mùi thơm gạo mới.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>An toàn tuyệt đối:</strong> Không chất tẩy trắng, không hàn the, không chất bảo quản.</li>
        <li><strong>Dễ chế biến:</strong> Ngâm nước ấm 10 phút rồi luộc sôi 3-4 phút, xả nước lạnh là có sợi bún trắng mướt như bún tươi.</li>
      </ul>
    `,
    ingredients: ["100% gạo tẻ quê nguyên chất", "Nước sạch tinh khiết"],
    rating: 4.6,
    reviewCount: 112,
    tags: [],
    stock: 100,
    expiry: "12 tháng",
    options: {
      sizes: [{ name: "Gói 1kg", price: 0 }],
      extras: [{ name: "Túi zip bảo quản tiện dụng", price: 0 }],
    },
  },
  "mang-kho": {
    name: "Măng Khô Tây Bắc (500g)",
    price: 120000,
    originalPrice: 140000,
    badge: "new",
    image: "images/shop/mang-kho.jpg",
    images: ["images/shop/mang-kho.jpg"],
    category: "do-kho",
    description:
      "Măng lưỡi lợn phơi nắng tự nhiên, giòn ngọt, không chất bảo quản.",
    longDescription: `
      <p class="mb-4"><strong>Măng Khô Tây Bắc (500g)</strong> chọn phần non măng lưỡi lợn bản địa, luộc kỹ và phơi nắng tự nhiên cho màu vàng hổ phách đẹp mắt.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Độ giòn sần sật:</strong> Miếng măng dày thịt, không xơ già, khi hầm cùng xương heo hoặc nấu miến vịt cho nước dùng ngọt thanh.</li>
        <li><strong>Đóng gói sạch sẽ:</strong> Túi hút ẩm kín khí dễ dàng bảo quản lâu dài.</li>
      </ul>
    `,
    ingredients: ["100% măng nứa / măng lưỡi lợn Tây Bắc phơi nắng"],
    rating: 4.8,
    reviewCount: 67,
    tags: ["new"],
    stock: 15,
    expiry: "12 tháng",
    options: {
      sizes: [{ name: "Túi 500g", price: 0 }],
      extras: [{ name: "Kèm hướng dẫn sơ chế măng nhanh", price: 0 }],
    },
  },

  // Dụng cụ & Quà tặng
  "hop-qua-tet": {
    name: 'Hộp Quà Tết "Sum Vầy"',
    price: 550000,
    originalPrice: 650000,
    badge: "seasonal",
    image:
      "https://images.unsplash.com/photo-1546964124-0cce460f38ef?q=80&w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1546964124-0cce460f38ef?q=80&w=800&auto=format&fit=crop",
    ],
    category: "qua-tang",
    description:
      "Hộp quà biếu Tết gồm: 1 chai nước chấm, 1 hộp nem, 1 gói bún, 1 hũ chà bông.",
    longDescription: `
      <p class="mb-4"><strong>Hộp Quà "Sum Vầy"</strong> thiết kế sang trọng với tông đỏ may mắn, thích hợp biếu tặng người thân, đối tác dịp lễ Tết.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Trọn bộ đặc sản:</strong> 1 chai nước chấm bún chả 500ml, 1 hộp nem cua bể, 1 gói bún khô Hà Nội, 1 hũ chà bông heo thủ công.</li>
        <li><strong>Kèm thiệp chúc:</strong> Hỗ trợ in hoặc viết thiệp chúc mừng theo yêu cầu.</li>
      </ul>
    `,
    ingredients: [
      "Nước chấm bún chả 500ml",
      "Nem cua bể hộp 10 cái",
      "Bún khô Hà Nội 1kg",
      "Chà bông heo thượng hạng 200g",
    ],
    rating: 5.0,
    reviewCount: 34,
    tags: ["new", "sale"],
    stock: 8,
    expiry: "Theo SP",
    options: {
      sizes: [{ name: "Tiêu chuẩn", price: 0 }],
      extras: [
        { name: "Kèm thiệp viết tay chúc mừng", price: 0 },
        { name: "Túi giấy cao cấp có quai lụa", price: 15000 },
      ],
    },
  },
  "bo-bat-dia": {
    name: "Bộ Bát Đĩa Xưa (Set 5 món)",
    price: 250000,
    originalPrice: 295000,
    badge: null,
    image:
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop",
    ],
    category: "qua-tang",
    description:
      "Bộ bát đĩa gốm sứ họa tiết gà trống/hoa chanh hoài cổ.",
    longDescription: `
      <p class="mb-4"><strong>Bộ Bát Đĩa Xưa (Set 5 món)</strong> chế tác từ gốm sứ Bát Tràng men ngà bền đẹp, nung ở nhiệt độ cao khử sạch chì.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Bộ sản phẩm gồm:</strong> 2 bát cơm, 1 tô lớn đựng bún phở, 1 đĩa sâu lòng và 1 chén nước chấm.</li>
        <li><strong>An toàn sử dụng:</strong> Dùng tốt trong lò vi sóng và máy rửa bát.</li>
      </ul>
    `,
    ingredients: ["Gốm sứ cao cấp tráng men ngà không chì"],
    rating: 4.9,
    reviewCount: 56,
    tags: [],
    stock: 10,
    expiry: "Vĩnh viễn",
    options: {
      sizes: [{ name: "Set 5 món", price: 0 }],
      extras: [
        { name: "Đóng hộp gỗ lót rơm quà tặng", price: 35000 },
        { name: "Thêm 2 đôi đũa tre khảm", price: 20000 },
      ],
    },
  },
};

window.shopProducts = shopProducts;
