// Product Database
const products = {
  // Cơm & Cơm tấm
  'com-suon': { 
    name: 'Cơm tấm sườn nướng', 
    price: 55000, 
    image: 'https://i.postimg.cc/HxjtFcGM/image.png',
    category: 'com',
    description: 'Cơm tấm với sườn nướng thơm ngon, kèm đồ chua và nước mắm truyền thống',
    rating: 5,
    reviewCount: 120,
    tags: ['bestseller'],
    options: {
      sizes: [
        { name: 'Thường', price: 0 },
        { name: 'Lớn', price: 10000 }
      ],
      extras: [
        { name: 'Thêm trứng ốp la', price: 10000 },
        { name: 'Thêm chả', price: 15000 },
        { name: 'Thêm bì', price: 5000 }
      ]
    }
  },
  'com-ga': { 
    name: 'Cơm gà xối mỡ', 
    price: 50000, 
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop',
    category: 'com',
    description: 'Cơm với gà xối mỡ giòn thơm, da giòn rụm, thịt mềm ngọt, kèm nước mắm gừng đặc biệt',
    rating: 4.5,
    reviewCount: 86,
    tags: ['new'],
    options: {
      sizes: [
        { name: 'Thường', price: 0 },
        { name: 'Lớn', price: 10000 }
      ],
      extras: [
        { name: 'Thêm gà', price: 20000 },
        { name: 'Thêm trứng ốp la', price: 10000 },
        { name: 'Thêm canh rong biển', price: 5000 }
      ]
    }
  },
  
  // Phở & Bún
  'pho-bo': { 
    name: 'Phở bò tái nạm', 
    price: 65000, 
    image: 'https://i.postimg.cc/0QZcXyrB/image.png',
    category: 'pho',
    description: 'Phở bò với nước dùng đậm đà, thịt bò tái và nạm mềm',
    rating: 4.8,
    reviewCount: 95,
    tags: ['bestseller'],
    options: {
      sizes: [
        { name: 'Nhỏ', price: 0 },
        { name: 'Vừa', price: 10000 },
        { name: 'Lớn', price: 20000 }
      ],
      extras: [
        { name: 'Thêm thịt bò', price: 20000 },
        { name: 'Thêm bò viên', price: 15000 }
      ]
    }
  },
  'bun-cha': { 
    name: 'Bún chả Hà Nội', 
    price: 60000, 
    image: 'https://i.postimg.cc/8k9hpv8b/image.png',
    category: 'pho',
    description: 'Bún chả với thịt nướng thơm lừng, nước mắm chua ngọt đặc trưng Hà Nội, kèm nem rán giòn rụm.',
    rating: 4.9,
    reviewCount: 156,
    tags: ['bestseller', 'delicacy'],
    options: {
      sizes: [
        { name: 'Thường', price: 0 },
        { name: 'Lớn (Thêm thịt)', price: 15000 },
        { name: 'Đặc biệt (Thêm nem)', price: 25000 }
      ],
      extras: [
        { name: 'Thêm chả viên', price: 20000 },
        { name: 'Thêm chả miếng', price: 20000 },
        { name: 'Thêm nem rán (1 cái)', price: 10000 },
        { name: 'Thêm bún', price: 5000 },
        { name: 'Rau sống thêm', price: 0 }
      ]
    }
  },
  
  // Bánh mì
  'banh-mi-thit': { 
    name: 'Bánh mì thịt', 
    price: 25000, 
    image: 'https://i.postimg.cc/tC6FYgpG/image.png',
    category: 'banh-mi',
    description: 'Bánh mì giòn rụm với 3 loại thịt nguội, pate gan nhà làm béo ngậy và đồ chua, rau thơm thanh mát.',
    rating: 4.6,
    reviewCount: 150,
    tags: ['bestseller', 'musttry', 'traditional'],
    longDescription: `
      <p class="mb-4"><strong>Bánh mì thịt</strong> - "Bản giao hưởng" của ẩm thực đường phố Việt Nam.</p>
      <p class="mb-4">Sự kết hợp hoàn hảo giữa vỏ bánh mì nướng giòn tan và nhân thịt đậm đà:</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-gray-600">
        <li><strong>Vỏ bánh:</strong> Nướng mới liên tục, nóng hổi, giòn rụm bên ngoài, mềm xốp bên trong.</li>
        <li><strong>Nhân thịt:</strong> Gồm chả lụa, thịt nguội (jambon), và thịt xá xíu đỏ au mọng nước.</li>
        <li><strong>Pate gan:</strong> Công thức gia truyền, thơm béo, không hôi, trải đều lớp nền đậm đà.</li>
        <li><strong>Sốt bơ trứng:</strong> Béo ngậy, vàng óng, làm dịu vị mặn của thịt.</li>
        <li><strong>Rau củ:</strong> Dưa leo giòn tan, đồ chua (cà rốt, củ cải) chua ngọt chống ngán, ngò rí và ớt sừng cay nồng.</li>
      </ul>
    `,
    ingredients: [
      "Bánh mì tươi",
      "Pate gan heo",
      "Chả lụa, Jambon, Thịt xá xíu",
      "Bơ trứng (Mayonnaise hand-made)",
      "Đồ chua, Dưa leo",
      "Ngò rí, Hành lá, Ớt",
      "Nước tương, Muối tiêu"
    ],
    images: [
      "https://i.postimg.cc/tC6FYgpG/image.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/B%C3%A1nh_m%C3%AC_th%E1%BB%8Bt_n%C6%B0%E1%BB%9Bng.jpg/1200px-B%C3%A1nh_m%C3%AC_th%E1%BB%8Bt_n%C6%B0%E1%BB%9Bng.jpg",
      "https://cdn.tgdd.vn/2021/05/CookProduct/Banh-mi-thit-heo-quay-thumb-620x620.jpg"
    ],
    options: {
      sizes: [
        { name: 'Thường', price: 0 },
        { name: 'Nhiều thịt', price: 10000 },
        { name: 'Nhiều Pate', price: 5000 }
      ],
      extras: [
        { name: 'Thêm trứng ốp la', price: 8000 },
        { name: 'Thêm chả lụa', price: 5000 },
        { name: 'Thêm phô mai', price: 5000 },
        { name: 'Không ớt', price: 0 },
        { name: 'Không rau', price: 0 }
      ]
    }
  },
  'banh-mi-cha-ca': { 
    name: 'Bánh mì chả cá', 
    price: 30000, 
    image: 'https://i.postimg.cc/Mp8VR8pM/image.png',
    category: 'banh-mi',
    description: 'Hương vị biển cả - Chả cá thu Nha Trang quết tay thủ công, chiên vàng ươm, kẹp cùng rau răm thơm nồng và nước sốt tỏi ớt chua ngọt.',
    longDescription: `
      <p class="mb-4"><strong>Bánh mì chả cá</strong> - Đặc sản biển cả giữa lòng phố thị.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-gray-600">
        <li><strong>Chả cá:</strong> Được làm từ cá thu tươi quết tay thủ công, dai ngon tự nhiên, không hàn the.</li>
        <li><strong>Nước sốt:</strong> Sốt tỏi ớt chua ngọt đặc biệt, dậy mùi chanh cốm.</li>
        <li><strong>Rau ăn kèm:</strong> Rau răm cay nhẹ, dưa leo giòn tan.</li>
      </ul>
    `,
    rating: 4.8,
    reviewCount: 95,
    tags: ['musttry', 'new'],
    ingredients: [
      "Bánh mì tươi",
      "Chả cá thu Nha Trang",
      "Rau răm, Dưa leo",
      "Sốt tỏi ớt chua ngọt"
    ],
    images: [
      "https://i.postimg.cc/Mp8VR8pM/image.png"
    ],
    options: {
      sizes: [
        { name: 'Thường', price: 0 },
        { name: 'Thêm chả cá', price: 15000 }
      ],
      extras: [
        { name: 'Thêm sốt cay', price: 0 }
      ]
    }
  },
  
  // Món ăn nhanh
  'burger-ga': { 
    name: 'Burger gà giòn', 
    price: 45000, 
    image: 'https://i.postimg.cc/N0sXJ7TQ/image.png',
    category: 'mon-an-nhanh',
    description: 'Burger với thịt gà chiên giòn rụm, rau xà lách tươi và sốt mayonnaise béo ngậy.',
    longDescription: `
       <p class="mb-4"><strong>Lưu ý:</strong> Mua size Lớn tặng ngay 1 Coca tươi mát!</p>
       <p>Thịt gà được tẩm ướp gia vị bí truyền, chiên giòn tan nhưng vẫn giữ được độ mọng nước bên trong.</p>
    `,
    rating: 4.5,
    reviewCount: 110,
    tags: ['sale'],
    ingredients: [
      "Vỏ bánh burger mè",
      "Thịt gà chiên giòn",
      "Xà lách, Cà chua",
      "Sốt Mayonnaise"
    ],
    images: [
      "https://i.postimg.cc/N0sXJ7TQ/image.png"
    ],
    options: {
      sizes: [
        { name: 'Thường', price: 0 },
        { name: 'Lớn (Tặng Coca)', price: 15000 }
      ],
      extras: [
        { name: 'Thêm phô mai', price: 5000 },
        { name: 'Thêm khoai tây chiên', price: 15000 }
      ]
    }
  },
  'pizza-hai-san': { 
    name: 'Pizza Hải Sản Nhiệt Đới', 
    price: 129000, 
    image: 'https://i.postimg.cc/tgBxLZtW/image.png',
    category: 'mon-an-nhanh',
    description: 'Đế bánh nướng giòn tan, phủ đầy tôm tươi, mực giòn và phô mai Mozzarella thượng hạng.',
    longDescription: `
      <p class="mb-4"><strong>Pizza Hải Sản</strong> - Bữa tiệc vị giác từ đại dương.</p>
      <p>Hương vị tươi ngon của hải sản kết hợp cùng sốt cà chua Ý và phô mai béo ngậy:</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-gray-600">
        <li><strong>Đế bánh:</strong> Ủ bột tươi mỗi ngày, nướng củi thơm lừng.</li>
        <li><strong>Topping:</strong> Tôm sú bóc vỏ, mực ống tươi, thanh cua và ớt chuông.</li>
        <li><strong>Phô mai:</strong> Lớp Mozzarella dày dặn, kéo sợi hấp dẫn.</li>
      </ul>
    `,
    rating: 4.7,
    reviewCount: 38,
    tags: ['bestseller', 'spicy'],
    ingredients: ["Đế Pizza tươi", "Tôm, Mực, Thanh cua", "Phô mai Mozzarella", "Sốt cà chua Ý", "Ớt chuông, Hành tây"],
    images: ["https://i.postimg.cc/tgBxLZtW/image.png"],
    options: {
      sizes: [
        { name: 'Nhỏ (20cm)', price: 0 },
        { name: 'Vừa (24cm)', price: 40000 },
        { name: 'Lớn (30cm)', price: 80000 }
      ],
      extras: [
        { name: 'Đế dày', price: 0 },
        { name: 'Đế mỏng giòn', price: 0 },
        { name: 'Viền phô mai', price: 25000 },
        { name: 'Viền xúc xích', price: 30000 },
        { name: 'Gap đôi phô mai', price: 20000 },
        { name: 'Thêm hải sản', price: 35000 }
      ]
    }
  },
  
  // Đồ uống
  'tra-sua': { 
    name: 'Trà Sữa Trân Châu Đường Đen', 
    price: 35000, 
    image: 'https://i.postimg.cc/6Qbcx5d2/image.png',
    category: 'do-uong',
    description: 'Trà đen ủ lạnh 12h kết hợp sữa tươi thanh trùng và trân châu đường đen dẻo dai.',
    longDescription: `
      <p class="mb-4"><strong>Trà Sữa Quốc Dân</strong> - Vị ngon khó cưỡng.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-gray-600">
         <li><strong>Trà:</strong> Sử dụng trà đen Ceylon ủ lạnh để giữ trọn hương thơm.</li>
         <li><strong>Sữa:</strong> Sữa tươi nguyên kem béo ngậy.</li>
         <li><strong>Trân châu:</strong> Nấu mới mỗi 4 tiếng, giữ độ dai dẻo hoàn hảo, thấm đẫm vị đường đen Hàn Quốc.</li>
      </ul>
    `,
    rating: 4.9,
    reviewCount: 205,
    tags: ['bestseller', 'musttry'],
    ingredients: ["Trà đen Ceylon", "Sữa tươi thanh trùng", "Đường đen Hàn Quốc", "Trân châu Tapioca"],
    images: ["https://i.postimg.cc/6Qbcx5d2/image.png"],
    options: {
      sizes: [
        { name: 'Size M', price: 0 },
        { name: 'Size L', price: 8000 }
      ],
      extras: [
        // Mức đường
        { name: 'Đường 100%', price: 0 },
        { name: 'Đường 70%', price: 0 },
        { name: 'Đường 50%', price: 0 },
        { name: 'Đường 30%', price: 0 },
        { name: 'Không đường', price: 0 },
        // Mức đá
        { name: 'Đá 100%', price: 0 },
        { name: 'Đá 70%', price: 0 },
        { name: 'Đá 50%', price: 0 },
        { name: 'Đá 30%', price: 0 },
        { name: 'Không đá', price: 0 },
        // Toppings
        { name: 'Trân châu đen', price: 5000 },
        { name: 'Trân châu trắng', price: 5000 },
        { name: 'Trân châu hoàng kim', price: 6000 },
        { name: 'Pudding trứng', price: 7000 },
        { name: 'Thạch rau câu', price: 5000 },
        { name: 'Kem Cheese', price: 10000 },
        { name: 'Đào miếng', price: 8000 }
      ]
    }
  },
  'ca-phe-sua-da': { 
    name: 'Cà Phê Sữa Đá Sài Gòn', 
    price: 29000, 
    image: 'https://i.postimg.cc/63N33CVD/image.png',
    category: 'do-uong',
    description: 'Cà phê rang xay nguyên chất pha phin truyền thống, kết hợp cùng sữa đặc béo ngậy.',
    longDescription: `
      <p class="mb-4"><strong>Cà Phê Sữa Đá Sài Gòn</strong> - Hương vị đánh thức mọi giác quan.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-gray-600">
         <li><strong>Cà phê:</strong> Robusta & Arabica được tuyển chọn, rang mộc và pha phin chậm.</li>
         <li><strong>Sữa:</strong> Sữa đặc có đường cao cấp tạo độ béo mượt mà.</li>
         <li><strong>Hương vị:</strong> Đậm đà, đắng nhẹ hậu vị ngọt, thơm nồng nàn.</li>
      </ul>
    `,
    rating: 4.8,
    reviewCount: 98,
    tags: ['bestseller', 'traditional'],
    ingredients: ["Cà phê rang mộc", "Sữa đặc béo", "Đá viên tinh khiết"],
    images: ["https://i.postimg.cc/63N33CVD/image.png"],
    options: {
      sizes: [
        { name: 'Size M', price: 0 },
        { name: 'Size L', price: 10000 }
      ],
      extras: [
        // Mức đường (từ sữa đặc)
        { name: 'Nhiều sữa (Ngọt)', price: 0 },
        { name: 'Sữa vừa (Chuẩn)', price: 0 },
        { name: 'Ít sữa (Đậm vị)', price: 0 },
        // Mức đá
        { name: 'Đá 100%', price: 0 },
        { name: 'Đá 70%', price: 0 },
        { name: 'Đá 50%', price: 0 },
        { name: 'Không đá', price: 0 },
        // Toppings/Extras
        { name: 'Thêm shot Espresso', price: 10000 },
        { name: 'Thêm sữa đặc', price: 5000 },
        { name: 'Thêm kem béo', price: 10000 },
        { name: 'Thêm trân châu đen', price: 5000 }
      ]
    }
  }
};
