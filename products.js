// Product Database
const products = {
  // Cơm & Cơm tấm
  "com-suon": {
    name: "Cơm tấm sườn nướng",
    price: 55000,
    originalPrice: 65000,
    badge: "hot",
    image: "https://i.postimg.cc/HxjtFcGM/image.png",
    category: "com",
    description:
      "Cơm tấm với sườn nướng thơm ngon, kèm đồ chua và nước mắm truyền thống",
    rating: 5,
    reviewCount: 120,
    tags: ["bestseller"],
    dietary: ["meat"],
    images: [
      "https://i.postimg.cc/HxjtFcGM/image.png",
      "https://i.postimg.cc/zXc5PTQT/mon-com-tam.jpg",
      "https://i.postimg.cc/N0htQBBM/Cach-lam-com-tam-suon-bi-174771141-10222974590285980-4766378650033100313-n-1620088151-815-width2048h.jpg",
      "https://i.postimg.cc/52Q1c6cT/7-Hoan-thien-thanh-pham-1-6244-1709800134.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Cơm tấm sườn nướng</strong> là món ăn đặc sản "huyền thoại" của Sài Gòn, mang hương vị đậm đà khó quên.</p>
      <p class="mb-4">Tại Món Ngon Express, chúng tôi nâng tầm món ăn bình dân này thành một trải nghiệm ẩm thực trọn vẹn:</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Sườn nướng:</strong> Chúng tôi chọn loại sườn cốt lết có tỉ lệ nạc mỡ hoàn hảo. Sườn được đập mềm, ướp với mật ong rừng, sả băm, tỏi và nước tương thượng hạng trong 12 tiếng. Khi nướng trên than hoa hồng rực, miếng sườn chuyển màu nâu cánh gián, bóng bẩy và tỏa hương thơm nức mũi.</li>
        <li><strong>Cơm tấm:</strong> Nấu từ hạt gạo tấm mẳn (gạo vỡ) đặc trưng, được hấp cách thủy (thổi) để hạt cơm tơi xốp, khô ráo nhưng vẫn giữ được độ ngọt và dẻo.</li>
        <li><strong>Nước mắm:</strong> "Linh hồn" của đĩa cơm là chén nước mắm kẹo, pha chua ngọt cay nồng, rưới lên cơm tạo nên sự hòa quyện tuyệt vời.</li>
      </ul>
    `,
    ingredients: [
      "Sườn cốt lết heo",
      "Gạo tấm thơm",
      "Đồ chua (Cà rốt, Củ cải)",
      "Nước mắm gia truyền",
      "Mỡ hành",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Lớn (Thêm cơm + thịt)", price: 15000 },
      ],
      extras: [
        { name: "Thêm sườn nướng", price: 25000 },
        { name: "Thêm trứng ốp la", price: 10000 },
        { name: "Thêm chả trứng", price: 15000 },
        { name: "Thêm bì heo", price: 5000 },
        { name: "Cơm thêm", price: 5000 },
        { name: "Canh rong biển", price: 5000 },
        { name: "Trà đá", price: 2000 },
        { name: "Khăn lạnh", price: 2000 },
        { name: "Hộp mang về", price: 5000 },
      ],
    },
  },
  "com-ga": {
    name: "Cơm gà xối mỡ",
    price: 50000,
    originalPrice: 58000,
    badge: "new",
    image:
      "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop",
    category: "com",
    description:
      "Cơm với gà xối mỡ giòn thơm, da giòn rụm, thịt mềm ngọt, kèm nước mắm gừng đặc biệt",
    rating: 4.5,
    reviewCount: 86,
    tags: ["new"],
    dietary: ["meat"],
    images: [
      "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop",
      "https://cdn.tgdd.vn/2021/04/CookProduct/1200-1200x676-3.jpg",
      "images/com/com-ga-2.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Cơm gà xối mỡ</strong> - Một kiệt tác của nghệ thuật chiên giòn.</p>
      <p class="mb-4">Điểm làm nên thương hiệu của món ăn này chính là kỹ thuật "xối mỡ" độc đáo:</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Gà xối mỡ:</strong> Thay vì chiên ngập dầu thông thường, đùi gà được xối dòng mỡ nóng liên tục lên bề mặt da. Kết quả là lớp da gà phồng rộp, giòn tan như bánh đa, mỏng tang và không hề bị ngấm dầu, trong khi thịt gà bên trong vẫn chín tới, mềm ẩm và mọng nước.</li>
        <li><strong>Cơm chiên nghệ:</strong> Cơm được nấu cùng nước luộc gà và nghệ tươi giã nhuyễn, cho màu vàng ươm đẹp mắt và mùi thơm thoang thoảng. Hạt cơm sau đó được chiên áp chảo nhanh để se mặt, dẻo tơi từng hạt.</li>
        <li><strong>Nước chấm:</strong> Nước tương pha xì dầu tỏi ớt hoặc nước mắm gừng cay nồng là hai lựa chọn hoàn hảo để chấm thịt gà.</li>
      </ul>
    `,
    ingredients: [
      "Đùi gà góc tư (Gà thả vườn)",
      "Gạo thơm, Nghệ tươi",
      "Gừng, Tỏi, Ớt hiểm",
      "Dưa leo, Xà lách, Cà chua",
      "Dầu thực vật (Không Cholesterol)",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Lớn", price: 10000 },
      ],
      extras: [
        { name: "Thêm đùi gà", price: 25000 },
        { name: "Thêm trứng ốp la", price: 10000 },
        { name: "Cơm thêm", price: 5000 },
        { name: "Canh cải ngọt", price: 5000 },
        { name: "Trà đá", price: 2000 },
        { name: "Khăn lạnh", price: 2000 },
        { name: "Hộp mang về", price: 5000 },
      ],
    },
  },
  "com-chien-hai-san": {
    name: "Cơm chiên hải sản",
    price: 65000,
    originalPrice: 75000,
    badge: "new",
    image: "images/com/com-chien-hai-san-1.jpg",
    category: "com",
    description: "Cơm chiên giòn hạt với tôm, mực, chả lụa và rau củ hạt lựu.",
    rating: 4.6,
    reviewCount: 75,
    tags: ["new"],
    dietary: ["seafood"],
    images: [
      "images/com/com-chien-hai-san-1.jpg",
      "images/com/com-chien-hai-san-2.jpg",
      "images/com/com-chien-hai-san-3.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Cơm chiên hải sản</strong> - Mang hương vị tươi mát của đại dương vào trong từng bữa ăn.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Hạt cơm:</strong> Được chiên trên lửa lớn (wok hei) bằng chảo gang, giúp hạt cơm săn lại, nhảy múa trên chảo, thấm đều gia vị tiêu, tỏi nhưng không bị khô cứng.</li>
        <li><strong>Hải sản tươi sống:</strong> Tôm sú biển bóc vỏ, giữ lại phần đuôi đẹp mắt. Mực ống tươi được khứa vảy rồng, giòn sần sật. Chả cá thát lát dai ngon.</li>
        <li><strong>Rau củ đa sắc:</strong> Đậu hà lan xanh mướt, cà rốt cam tươi, bắp mỹ vàng óng... không chỉ tạo nên bức tranh màu sắc rực rỡ mà còn bổ sung chất xơ và vị ngọt tự nhiên cho món ăn.</li>
      </ul>
    `,
    ingredients: [
      "Gạo thơm lài",
      "Tôm sú, Mực ống tươi",
      "Chả lụa, Lạp xưởng",
      "Trứng gà so",
      "Đậu hà lan, Cà rốt, Bắp mỹ",
      "Hành lá, Ngò rí, Tiêu đen",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Lớn", price: 15000 },
      ],
      extras: [
        { name: "Thêm tôm mực", price: 20000 },
        { name: "Thêm trứng ốp la", price: 10000 },
        { name: "Cơm thêm", price: 5000 },
        { name: "Trà đá", price: 2000 },
        { name: "Khăn lạnh", price: 2000 },
        { name: "Hộp mang về", price: 5000 },
      ],
    },
  },

  // Phở & Bún
  "pho-bo": {
    name: "Phở bò tái nạm",
    price: 65000,
    originalPrice: 75000,
    badge: "hot",
    image: "https://i.postimg.cc/0QZcXyrB/image.png",
    category: "pho",
    description: "Phở bò với nước dùng đậm đà, thịt bò tái và nạm mềm",
    rating: 4.8,
    reviewCount: 95,
    tags: ["bestseller"],
    dietary: ["meat"],
    images: [
      "https://i.postimg.cc/0QZcXyrB/image.png",
      "https://cdn.tgdd.vn/2021/07/CookProduct/1200-1200x676-18.jpg",
      "https://static.vinwonders.com/production/pho-bo-ha-noi-1.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Phở bò tái nạm</strong> - Tinh hoa ẩm thực Việt Nam, món ăn "chữa lành" tâm hồn.</p>
      <p class="mb-4">Bí quyết nằm ở nồi nước dùng "thần thánh":</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Nước dùng:</strong> Được hầm từ xương bò ống và sá sùng trong suốt 24 giờ để lấy hết vị ngọt tủy xương. Gia vị gồm quế, hồi, thảo quả, đinh hương được rang thơm và cho vào túi lọc, tạo nên hương thơm nồng nàn đặc trưng không thể nhầm lẫn.</li>
        <li><strong>Thịt bò:</strong> Phần thịt tái được thái mỏng tang, chần sơ qua nước sôi để giữ độ ngọt. Nạm bò có lẫn gân, được hầm mềm tới mức tan trong miệng nhưng vẫn còn chút độ giòn sần sật thú vị.</li>
        <li><strong>Bánh phở:</strong> Bánh phở tươi, trắng ngần, mềm mướt, độ dai vừa phải, không sử dụng hàn the hay chất bảo quản.</li>
      </ul>
    `,
    ingredients: [
      "Bánh phở tươi (Làm trong ngày)",
      "Thịt bò thăn (Tái), Nạm bò pha gân",
      "Xương bò ống (Hầm nước dùng)",
      "Sá sùng, Mía nướng",
      "Hành tây, Hành lá, Ngò gai, Rau quế",
      "Chanh, Ớt, Tương đen, Tương đỏ",
    ],
    options: {
      sizes: [
        { name: "Nhỏ", price: 0 },
        { name: "Vừa", price: 10000 },
        { name: "Lớn", price: 20000 },
      ],
      extras: [
        { name: "Thêm thịt bò tái", price: 20000 },
        { name: "Thêm nạm bò", price: 20000 },
        { name: "Thêm bò viên", price: 15000 },
        { name: "Thêm quẩy giòn", price: 5000 },
        { name: "Trứng trần", price: 5000 },
        { name: "Hành trần nước béo", price: 5000 },
        { name: "Trà đá", price: 2000 },
        { name: "Khăn lạnh", price: 2000 },
      ],
    },
  },
  "hu-tieu-nam-vang": {
    name: "Hủ tiếu Nam Vang",
    price: 55000,
    originalPrice: 65000,
    badge: null,
    image: "images/pho/hu-tieu-nam-vang-1.jpg",
    category: "pho",
    description:
      "Hủ tiếu dai dai, nước dùng ngọt xương, tôm tươi, thịt bằm, trứng cút và gan heo.",
    rating: 4.7,
    reviewCount: 110,
    tags: ["musttry"],
    dietary: ["meat", "seafood"],
    longDescription: `
      <p class="mb-4"><strong>Hủ tiếu Nam Vang</strong> - Món ngon trứ danh miền Tây Nam Bộ.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Nước dùng:</strong> Hầm từ xương ống, tôm khô và mực khô nướng, tạo nên vị ngọt thanh tao, sâu lắng, khác hẳn vị ngọt của phở.</li>
        <li><strong>Sợi hủ tiếu:</strong> Loại hủ tiếu bột lọc dai dai, trong suốt, không bị bở nát dù để lâu trong nước nóng.</li>
        <li><strong>Topping phong phú:</strong> Một tô đầy đủ bao gồm tôm sú đỏ tía, thịt bằm xào thơm lừng, gan heo bùi bùi, tim heo giòn, trứng cút béo ngậy và tôm khô đậm đà.</li>
        <li><strong>Rau sống:</strong> Rau cần tây, hẹ lá, giá sống và xà lách là những thứ không thể thiếu để cân bằng vị giác.</li>
      </ul>
    `,
    ingredients: [
      "Hủ tiếu dai Sa Đéc",
      "Tôm sú, Thịt bằm",
      "Gan heo, Tim heo, Trứng cút",
      "Tôm khô, Mực khô",
      "Nước dùng xương hầm",
      "Tỏi phi, Tóp mỡ",
      "Cần tây, Hẹ, Chanh, Ớt",
    ],
    images: [
      "images/pho/hu-tieu-nam-vang-1.jpg",
      "images/pho/hu-tieu-nam-vang-2.jpg",
      "images/pho/hu-tieu-nam-vang-3.jpg",
    ],
    options: {
      sizes: [
        { name: "Khô (Kèm chén nước lèo)", price: 0 },
        { name: "Nước", price: 0 },
      ],
      extras: [
        { name: "Thêm tôm", price: 15000 },
        { name: "Thêm thịt bằm", price: 10000 },
        { name: "Thêm xí quách", price: 20000 },
        { name: "Thêm trứng cút", price: 5000 },
        { name: "Bánh quẩy", price: 5000 },
        { name: "Trà đá", price: 2000 },
        { name: "Khăn lạnh", price: 2000 },
      ],
    },
  },
  "bun-cha": {
    name: "Bún chả Hà Nội",
    price: 60000,
    originalPrice: 70000,
    badge: "hot",
    image: "images/bun-cha/bun-cha-1.jpg",
    category: "pho",
    description:
      "Bún chả với thịt nướng thơm lừng, nước mắm chua ngọt đặc trưng Hà Nội, kèm nem rán giòn rụm.",
    rating: 4.9,
    reviewCount: 156,
    tags: ["bestseller", "delicacy"],
    dietary: ["meat"],
    images: [
      "images/bun-cha/bun-cha-1.jpg",
      "images/bun-cha/bun-cha-2.jpg",
      "images/bun-cha/bun-cha-3.jpg",
      "images/bun-cha/bun-cha-4.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Bún chả Hà Nội</strong> - Món ăn từng được Tổng thống Obama khen ngợi hết lời.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Thịt nướng:</strong> Được tẩm ướp cầu kỳ với hành tím, nước mắm ngon, nước hàng thắng từ đường, nướng trên than hoa đượm lửa. Thịt xém cạnh, thơm mùi khói nhưng bên trong vẫn mềm ngọt.</li>
        <li><strong>Nước mắm chấm:</strong> Được pha loãng, đun nóng, vị thanh dịu, chua ngọt hài hòa, đủ sức "đánh thức" vị giác. Trong bát nước chấm luôn có đu đủ xanh, cà rốt thái lát giòn sần sật.</li>
        <li><strong>Sự kết hợp:</strong> Gắp một đũa bún rối trắng tinh, nhúng vào bát nước chấm nóng hổi kèm miếng chả nướng thơm lừng, thêm chút rau sống tươi mát... đó là hương vị của mùa thu Hà Nội.</li>
      </ul>
    `,
    ingredients: [
      "Thịt nạc vai heo (Chả viên)",
      "Thịt ba chỉ heo (Chả miếng)",
      "Bún rối tươi",
      "Nước mắm cốt nhĩ",
      "Đu đủ xanh, Cà rốt",
      "Nem rán (Bánh đa nem)",
      "Rau sống: Xà lách, Tía tô, Kinh giới",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Lớn (Thêm thịt)", price: 15000 },
        { name: "Đặc biệt (Thêm nem)", price: 25000 },
      ],
      extras: [
        { name: "Thêm chả viên", price: 20000 },
        { name: "Thêm chả miếng", price: 20000 },
        { name: "Thêm nem rán (1 cái)", price: 10000 },
        { name: "Thêm bún", price: 5000 },
        { name: "Rau sống thêm", price: 0 },
        { name: "Trà đá", price: 2000 },
        { name: "Khăn lạnh", price: 2000 },
      ],
    },
  },

  // Bánh mì
  "banh-mi-thit": {
    name: "Bánh mì thịt",
    price: 25000,
    originalPrice: 30000,
    badge: "hot",
    image: "images/banh-mi/banh-mi-thit-2.jpg",
    category: "banh-mi",
    description:
      "Bánh mì giòn rụm với 3 loại thịt nguội, pate gan nhà làm béo ngậy và đồ chua, rau thơm thanh mát.",
    rating: 4.6,
    reviewCount: 150,
    tags: ["bestseller", "musttry", "traditional"],
    dietary: ["meat"],
    longDescription: `
      <p class="mb-4"><strong>Bánh mì thịt</strong> - Món ăn đường phố ngon nhất thế giới, niềm tự hào của người Việt.</p>
      <p class="mb-4">Ổ bánh mì Món Ngon Express có gì đặc biệt?</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Vỏ bánh:</strong> Được nướng mới liên tục 30 phút/lần. Vỏ bánh mỏng, giòn tan rôm rốp, ruột bánh mềm xốp, đặc ruột.</li>
        <li><strong>Nhân thịt:</strong> Sự kết hợp "thập cẩm" của các loại thịt nguội cao cấp: Chả lụa bì, Jambon thịt nguội, Thịt xá xíu quay lò... mỗi loại mang một hương vị riêng biệt.</li>
        <li><strong>Pate & Sốt:</strong> Pate gan heo được làm thủ công, béo ngậy, thơm lừng mùi gan và tiêu, không hề bị tanh. Sốt bơ trứng gà vàng óng ả làm dịu vị mặn của thịt.</li>
      </ul>
    `,
    ingredients: [
      "Bánh mì nóng giòn",
      "Pate gan heo (Handmade)",
      "Chả lụa bì, Jambon, Thịt xá xíu",
      "Bơ trứng (Sốt mayonnaise)",
      "Dưa leo, Đồ chua (Đu đủ, Cà rốt)",
      "Ngò rí, Hành lá, Ớt sừng",
      "Nước tương Maggi",
    ],
    images: [
      "images/banh-mi/banh-mi-thit-2.jpg",
      "images/banh-mi/banh-mi-thit-1.jpg",
      "images/banh-mi/banh-mi-thit-3.jpg",
      "images/banh-mi/banh-mi-thit-4.jpg",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Nhiều thịt", price: 10000 },
        { name: "Nhiều Pate", price: 5000 },
      ],
      extras: [
        { name: "Thêm trứng ốp la", price: 8000 },
        { name: "Thêm chả lụa", price: 5000 },
        { name: "Thêm phô mai", price: 5000 },
        { name: "Không ớt", price: 0 },
        { name: "Không rau", price: 0 },
        { name: "Nước suối", price: 5000 },
        { name: "Khăn lạnh", price: 2000 },
      ],
    },
  },
  "banh-mi-cha-ca": {
    name: "Bánh mì chả cá",
    price: 30000,
    originalPrice: 35000,
    badge: "new",
    image: "images/banh-mi/banh-mi-cha-ca-1.jpg",
    category: "banh-mi",
    description:
      "Hương vị biển cả - Chả cá thu Nha Trang quết tay thủ công, chiên vàng ươm, kẹp cùng rau răm thơm nồng và nước sốt tỏi ớt chua ngọt.",
    longDescription: `
      <p class="mb-4"><strong>Bánh mì chả cá</strong> - Gió biển Nha Trang giữa lòng thành phố.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Chả cá:</strong> Được làm từ 100% cá thu tươi và các loại cá biển, quết tay thủ công để tạo độ dai tự nhiên, hoàn toàn không sử dụng hàn the. Chả được chiên vàng ươm, thơm nức mũi.</li>
        <li><strong>Nước sốt:</strong> Sốt tỏi ớt chua ngọt đặc biệt, được pha chế theo công thức riêng, hơi sệt, vị cay nồng kích thích vị giác mạnh mẽ.</li>
        <li><strong>Rau răm:</strong> Điểm nhấn không thể thiếu, rau răm cay nhẹ, thơm nồng giúp khử tanh và làm dậy mùi cá.</li>
      </ul>
    `,
    rating: 4.8,
    reviewCount: 95,
    tags: ["musttry", "new"],
    ingredients: [
      "Bánh mì nóng",
      "Chả cá thu Nha Trang",
      "Rau răm, Dưa leo",
      "Sốt tỏi ớt chua ngọt",
      "Tương ớt",
    ],
    images: [
      "images/banh-mi/banh-mi-cha-ca-1.jpg",
      "images/banh-mi/banh-mi-cha-ca-2.jpg",
      "images/banh-mi/banh-mi-cha-ca-3.jpg",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Thêm chả cá", price: 15000 },
      ],
      extras: [
        { name: "Thêm sốt cay", price: 0 },
        { name: "Không rau răm", price: 0 },
        { name: "Thêm trứng ốp la", price: 8000 },
        { name: "Nước suối", price: 5000 },
        { name: "Khăn lạnh", price: 2000 },
      ],
    },
  },
  "banh-mi-xiu-mai": {
    name: "Bánh mì xíu mại",
    price: 25000,
    originalPrice: 30000,
    badge: "new",
    image: "images/banh-mi/banh-mi-xiu-mai-1.jpg",
    category: "banh-mi",
    description:
      "Bánh mì giòn rụm chấm sốt xíu mại cà chua đậm đà, kèm dưa leo và ngò rí.",
    rating: 4.9,
    reviewCount: 42,
    tags: ["new", "musttry"],
    dietary: ["meat"],
    longDescription: `
      <p class="mb-4"><strong>Bánh mì xíu mại</strong> - Sự kết hợp hoàn hảo giữa vị giòn của bánh mì và vị đậm đà của xíu mại.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Xíu mại:</strong> Viên xíu mại to tròn, được làm từ thịt heo nạc vai xay nhuyễn trộn với củ sắn cắt lựu, hấp chín tới để giữ độ ngọt. Sau đó được om trong sốt cà chua đỏ mọng.</li>
        <li><strong>Nước sốt:</strong> Sốt cà chua hương vị chua ngọt hài hòa, thêm chút cay nhẹ của ớt băm, đậm đà khó cưỡng khi chấm cùng bánh mì.</li>
        <li><strong>Rau ăn kèm:</strong> Dưa leo giòn tan, ngò rí thơm lừng và một chút ớt lát cay nồng tạo nên bản giao hưởng hương vị.</li>
      </ul>
    `,
    ingredients: [
      "Bánh mì nóng giòn",
      "Thịt heo nạc vai",
      "Sốt cà chua",
      "Dưa leo, Ngò rí",
      "Củ sắn, Hành tây",
    ],
    images: [
      "images/banh-mi/banh-mi-xiu-mai-1.jpg",
      "images/banh-mi/banh-mi-xiu-mai-2.jpg",
      "images/banh-mi/banh-mi-xiu-mai-3.jpg",
      "images/banh-mi/banh-mi-xiu-mai-4.jpg",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Thêm xíu mại", price: 10000 },
      ],
      extras: [
        { name: "Thêm trứng ốp la", price: 8000 },
        { name: "Bánh mì thêm", price: 5000 },
        { name: "Nước suối", price: 5000 },
        { name: "Khăn lạnh", price: 2000 },
      ],
    },
  },

  // Món ăn nhanh
  "burger-ga": {
    name: "Burger gà giòn",
    price: 45000,
    originalPrice: 55000,
    badge: "hot",
    image: "https://i.postimg.cc/N0sXJ7TQ/image.png",
    category: "mon-an-nhanh",
    description:
      "Burger với thịt gà chiên giòn rụm, rau xà lách tươi và sốt mayonnaise béo ngậy.",
    longDescription: `
       <p class="mb-4"><strong>Lưu ý:</strong> Mua size Lớn tặng ngay 1 Coca tươi mát!</p>
       <p class="mb-4"><strong>Burger Gà Giòn</strong> - Bữa ăn nhanh gọn, đầy đủ dinh dưỡng.</p>
       <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
         <li><strong>Vỏ bánh:</strong> Bánh mì tươi rắc mè, nướng nhẹ trước khi kẹp nhân để tạo độ giòn và thơm.</li>
         <li><strong>Nhân gà:</strong> Lườn gà tươi được tẩm ướp với 11 loại thảo mộc, áo lớp bột mỏng và chiên vàng. Thịt bên trong mềm ẩm, không bị khô.</li>
         <li><strong>Rau & Sốt:</strong> Xà lách Lolo xanh non, cà chua Đà Lạt tươi rói kết hợp cùng sốt Mayonnaise và tương cà chua ngọt.</li>
       </ul>
    `,
    rating: 4.5,
    reviewCount: 110,
    tags: ["sale"],
    ingredients: [
      "Vỏ bánh burger mè",
      "Thịt gà chiên giòn",
      "Xà lách, Cà chua",
      "Sốt Mayonnaise",
      "Tương cà",
    ],
    images: [
      "https://i.postimg.cc/N0sXJ7TQ/image.png",
      "images/fastfood/burger-ga-2.jpg",
      "images/fastfood/burger-ga-3.jpg",
    ],
    options: {
      sizes: [
        { name: "Thường", price: 0 },
        { name: "Lớn (Tặng Coca)", price: 15000 },
      ],
      extras: [
        { name: "Thêm phô mai lát", price: 5000 },
        { name: "Thêm thịt gà", price: 20000 },
        { name: "Thêm trứng ốp la", price: 8000 },
        { name: "Thêm khoai tây chiên", price: 15000 },
        { name: "Đổi vỏ bánh than tre", price: 5000 },
        { name: "Không rau", price: 0 },
        { name: "Nước ngọt", price: 10000 },
      ],
    },
  },
  "pizza-hai-san": {
    name: "Pizza Hải Sản Nhiệt Đới",
    price: 129000,
    originalPrice: 155000,
    badge: "hot",
    image: "https://i.postimg.cc/tgBxLZtW/image.png",
    category: "mon-an-nhanh",
    description:
      "Đế bánh nướng giòn tan, phủ đầy tôm tươi, mực giòn và phô mai Mozzarella thượng hạng.",
    longDescription: `
      <p class="mb-4"><strong>Pizza Hải Sản</strong> - Bữa tiệc vị giác từ đại dương.</p>
      <p>Hương vị tươi ngon của hải sản kết hợp cùng sốt cà chua Ý và phô mai béo ngậy:</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Đế bánh:</strong> Ủ bột tươi mỗi ngày, nướng củi thơm lừng.</li>
        <li><strong>Topping:</strong> Tôm sú bóc vỏ, mực ống tươi, thanh cua và ớt chuông.</li>
        <li><strong>Phô mai:</strong> Lớp Mozzarella dày dặn, kéo sợi hấp dẫn.</li>
      </ul>
    `,
    rating: 4.7,
    reviewCount: 38,
    tags: ["bestseller", "spicy"],
    ingredients: [
      "Đế Pizza tươi",
      "Tôm, Mực, Thanh cua",
      "Phô mai Mozzarella",
      "Sốt cà chua Ý",
      "Ớt chuông, Hành tây",
    ],
    images: [
      "https://i.postimg.cc/tgBxLZtW/image.png",
      "images/fastfood/pizza-hai-san-2.jpg",
      "images/fastfood/pizza-hai-san-3.jpg",
    ],
    options: {
      sizes: [
        { name: "Nhỏ (20cm)", price: 0 },
        { name: "Vừa (24cm)", price: 40000 },
        { name: "Lớn (30cm)", price: 80000 },
      ],
      extras: [
        { name: "Đế dày", price: 0 },
        { name: "Đế mỏng giòn", price: 0 },
        { name: "Viền phô mai", price: 25000 },
        { name: "Viền xúc xích", price: 30000 },
        { name: "Gấp đôi phô mai", price: 20000 },
        { name: "Thêm hải sản", price: 35000 },
        { name: "Tương ớt gói", price: 0 },
        { name: "Khăn ướt", price: 2000 },
      ],
    },
  },
  "ga-ran-sot-cay": {
    name: "Gà Rán Sốt Cay",
    price: 48000,
    originalPrice: 58000,
    badge: "hot",
    image: "images/fastfood/ga-ran-sot-cay-1.jpg",
    category: "mon-an-nhanh",
    description: "Gà rán giòn rụm phủ sốt cay nồng phong cách Hàn Quốc.",
    rating: 4.9,
    reviewCount: 200,
    tags: ["spicy", "bestseller"],
    dietary: ["meat", "spicy"],
    longDescription: `
      <p class="mb-4"><strong>Gà Rán Sốt Cay</strong> - Vị cay bùng nổ, giòn tan khó cưỡng.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Lớp vỏ:</strong> Bột chiên giòn rụm, giữ độ giòn lâu gấp đôi.</li>
        <li><strong>Sốt cay:</strong> Sốt ớt Gochujang Hàn Quốc cay nồng, ngọt nhẹ, kích thích vị giác.</li>
        <li><strong>Thịt gà:</strong> Tươi ngon, mọng nước, tẩm ướp đậm đà.</li>
      </ul>
    `,
    ingredients: [
      "Thịt gà tươi",
      "Bột chiên giòn",
      "Sốt Gochujang",
      "Mè rang",
      "Mật ong",
    ],
    images: [
      "images/fastfood/ga-ran-sot-cay-1.jpg",
      "images/fastfood/ga-ran-sot-cay-2.jpg",
      "images/fastfood/ga-ran-sot-cay-3.jpg",
    ],
    options: {
      sizes: [
        { name: "3 miếng", price: 0 },
        { name: "6 miếng", price: 40000 },
      ],
      extras: [
        { name: "Thêm sốt phô mai", price: 10000 },
        { name: "Thêm sốt cay", price: 5000 },
        { name: "Sốt để riêng", price: 0 },
        { name: "Thêm khoai tây", price: 15000 },
        { name: "Coca tươi", price: 10000 },
        { name: "Găng tay nilon", price: 0 },
      ],
    },
  },

  // Đồ uống
  "tra-sua": {
    name: "Trà Sữa Trân Châu Đường Đen",
    price: 35000,
    originalPrice: 42000,
    badge: "hot",
    image: "https://i.postimg.cc/6Qbcx5d2/image.png",
    category: "do-uong",
    description:
      "Trà đen ủ lạnh 12h kết hợp sữa tươi thanh trùng và trân châu đường đen dẻo dai.",
    longDescription: `
      <p class="mb-4"><strong>Trà Sữa Quốc Dân</strong> - Vị ngon khó cưỡng.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
         <li><strong>Trà:</strong> Sử dụng trà đen Ceylon ủ lạnh để giữ trọn hương thơm.</li>
         <li><strong>Sữa:</strong> Sữa tươi nguyên kem béo ngậy.</li>
         <li><strong>Trân châu:</strong> Nấu mới mỗi 4 tiếng, giữ độ dai dẻo hoàn hảo, thấm đẫm vị đường đen Hàn Quốc.</li>
      </ul>
    `,
    rating: 4.9,
    reviewCount: 205,
    tags: ["bestseller", "musttry"],
    ingredients: [
      "Trà đen Ceylon",
      "Sữa tươi thanh trùng",
      "Đường đen Hàn Quốc",
      "Trân châu Tapioca",
    ],
    images: [
      "https://i.postimg.cc/6Qbcx5d2/image.png",
      "images/drinks/tra-sua-2.jpg",
      "images/drinks/tra-sua-3.jpg",
    ],
    options: {
      sizes: [
        { name: "Size M", price: 0 },
        { name: "Size L", price: 8000 },
      ],
      extras: [
        // Mức đường
        { name: "Đường 100%", price: 0 },
        { name: "Đường 70%", price: 0 },
        { name: "Đường 50%", price: 0 },
        { name: "Đường 30%", price: 0 },
        { name: "Không đường", price: 0 },
        // Mức đá
        { name: "Đá 100%", price: 0 },
        { name: "Đá 70%", price: 0 },
        { name: "Đá 50%", price: 0 },
        { name: "Đá 30%", price: 0 },
        { name: "Không đá", price: 0 },
        // Toppings
        { name: "Trân châu đen", price: 5000 },
        { name: "Trân châu trắng", price: 5000 },
        { name: "Trân châu hoàng kim", price: 6000 },
        { name: "Pudding trứng", price: 7000 },
        { name: "Thạch rau câu", price: 5000 },
        { name: "Kem Cheese", price: 10000 },
        { name: "Đào miếng", price: 8000 },
      ],
    },
  },
  "ca-phe-sua-da": {
    name: "Cà Phê Sữa Đá Sài Gòn",
    price: 29000,
    originalPrice: 35000,
    badge: "hot",
    image: "https://i.postimg.cc/63N33CVD/image.png",
    category: "do-uong",
    description:
      "Cà phê rang xay nguyên chất pha phin truyền thống, kết hợp cùng sữa đặc béo ngậy.",
    longDescription: `
      <p class="mb-4"><strong>Cà Phê Sữa Đá Sài Gòn</strong> - Hương vị đánh thức mọi giác quan.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
         <li><strong>Cà phê:</strong> Robusta & Arabica được tuyển chọn, rang mộc và pha phin chậm.</li>
         <li><strong>Sữa:</strong> Sữa đặc có đường cao cấp tạo độ béo mượt mà.</li>
         <li><strong>Hương vị:</strong> Đậm đà, đắng nhẹ hậu vị ngọt, thơm nồng nàn.</li>
      </ul>
    `,
    rating: 4.8,
    reviewCount: 98,
    tags: ["bestseller", "traditional"],
    ingredients: ["Cà phê rang mộc", "Sữa đặc béo", "Đá viên tinh khiết"],
    images: [
      "https://i.postimg.cc/63N33CVD/image.png",
      "images/drinks/ca-phe-sua-da-2.jpg",
      "images/drinks/ca-phe-sua-da-3.jpg",
    ],
    options: {
      sizes: [
        { name: "Size M", price: 0 },
        { name: "Size L", price: 10000 },
      ],
      extras: [
        // Mức đường (từ sữa đặc)
        { name: "Nhiều sữa (Ngọt)", price: 0 },
        { name: "Sữa vừa (Chuẩn)", price: 0 },
        { name: "Ít sữa (Đậm vị)", price: 0 },
        // Mức đá
        { name: "Đá 100%", price: 0 },
        { name: "Đá 70%", price: 0 },
        { name: "Đá 50%", price: 0 },
        { name: "Không đá", price: 0 },
        // Toppings/Extras
        { name: "Thêm shot Espresso", price: 10000 },
        { name: "Thêm sữa đặc", price: 5000 },
        { name: "Thêm kem béo", price: 10000 },
        { name: "Thêm trân châu đen", price: 5000 },
      ],
    },
  },
  "sinh-to-bo": {
    name: "Sinh tố bơ 034",
    price: 45000,
    originalPrice: 52000,
    badge: "seasonal",
    image: "images/drinks/sinh-to-bo-1.jpg",
    category: "do-uong",
    description: "Bơ sáp 034 dẻo quánh, xay cùng sữa đặc và sữa tươi.",
    rating: 5,
    reviewCount: 300,
    tags: ["seasonal"],
    dietary: ["vegetarian"],
    images: [
      "images/drinks/sinh-to-bo-1.jpg",
      "images/drinks/sinh-to-bo-2.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Sinh tố bơ 034</strong> - "Nữ hoàng" của các loại sinh tố.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Chất lượng bơ:</strong> Sử dụng giống bơ 034 Đắk Lắk, cơm vàng, hạt lép, độ dẻo và béo vượt trội so với bơ thường.</li>
        <li><strong>Công thức:</strong> Xay cùng sữa đặc Ông Thọ và sữa tươi Vinamilk theo tỷ lệ vàng, tạo độ ngọt béo vừa phải.</li>
        <li><strong>Kết cấu:</strong> Dẻo mịn như kem, không bị dăm đá.</li>
      </ul>
    `,
    ingredients: [
      "Bơ sáp 034",
      "Sữa đặc có đường",
      "Sữa tươi tiệt trùng",
      "Đá bi",
    ],
    options: {
      sizes: [{ name: "Ly", price: 0 }],
      extras: [
        { name: "Thêm sầu riêng", price: 20000 },
        { name: "Thêm dừa khô", price: 5000 },
        { name: "Ít sữa", price: 0 },
        { name: "Nhiều sữa", price: 0 },
        { name: "Ít đá", price: 0 },
        { name: "Kèm muỗng", price: 0 },
      ],
    },
  },

  // Tráng miệng
  "banh-flan": {
    name: "Bánh Flan Caramen",
    price: 18000,
    originalPrice: 22000,
    badge: "hot",
    image: "images/desserts/banh-flan-1.jpg",
    category: "trang-mieng",
    description:
      "Bánh flan mềm mịn, béo ngậy vị trứng sữa, đẫm sốt caramen đắng nhẹ thơm lừng.",
    rating: 5,
    reviewCount: 220,
    tags: ["bestseller", "dessert"],
    dietary: ["vegetarian"],
    images: [
      "images/desserts/banh-flan-1.jpg",
      "images/desserts/banh-flan-2.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Bánh Flan Caramen</strong> - Món tráng miệng quốc dân vạn người mê.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Kết cấu:</strong> Mềm mịn mướt, tan ngay trong miệng, không bị rỗ.</li>
        <li><strong>Hương vị:</strong> Vị béo của trứng gà tươi và sữa, cân bằng bởi vị đắng nhẹ của caramen thắng tay thủ công.</li>
        <li><strong>Ăn kèm:</strong> Đá bào mát lạnh và cà phê đen đậm đà.</li>
      </ul>
    `,
    ingredients: [
      "Trứng gà tươi",
      "Sữa tươi, Sữa đặc",
      "Đường cát (Caramen)",
      "Vani",
      "Cà phê đen (Ăn kèm)",
    ],
    options: {
      sizes: [{ name: "Cái", price: 0 }],
      extras: [
        { name: "Thêm cà phê", price: 2000 },
        { name: "Thêm đá bào", price: 0 },
        { name: "Mua 5 tặng 1", price: 90000 },
        { name: "Hộp mang về", price: 2000 },
        { name: "Thêm sữa đặc", price: 2000 },
        { name: "Muỗng nhựa", price: 0 },
      ],
    },
  },
  "che-khuc-bach": {
    name: "Chè Khúc Bạch Hạnh Nhân",
    price: 35000,
    originalPrice: 42000,
    badge: "new",
    image: "images/desserts/che-khuc-bach-1.jpg",
    category: "trang-mieng",
    description:
      "Khúc bạch phô mai dai béo, nhãn lồng giòn ngọt và hạnh nhân nướng thơm phức.",
    rating: 4.8,
    reviewCount: 156,
    tags: ["new", "dessert", "cooling"],
    dietary: ["vegetarian"],
    images: [
      "images/desserts/che-khuc-bach-1.jpg",
      "images/desserts/che-khuc-bach-2.jpg",
    ],
    longDescription: `
      <p class="mb-4"><strong>Chè Khúc Bạch</strong> - Khúc biến tấu thanh mát giải nhiệt mùa hè.</p>
      <ul class="list-disc pl-5 mb-4 space-y-2 text-ink-soft">
        <li><strong>Khúc bạch:</strong> Làm từ phô mai và sữa tươi, cắt miếng vuông vức, dai dai béo nhẹ.</li>
        <li><strong>Nước chè:</strong> Nấu từ đường phèn lá dứa, ngọt thanh tao, không gắt cổ.</li>
        <li><strong>Topping:</strong> Nhãn lồng Hưng Yên dày cùi và hạnh nhân lát rang vàng giòn rụm.</li>
      </ul>
    `,
    ingredients: [
      "Phô mai, Sữa tươi, Gelatin",
      "Nhãn lồng/Vải thiều",
      "Hạnh nhân lát",
      "Đường phèn",
      "Lá dứa",
    ],
    options: {
      sizes: [{ name: "Ly", price: 0 }],
      extras: [
        { name: "Thêm khúc bạch", price: 10000 },
        { name: "Thêm nhãn", price: 10000 },
        { name: "Thêm hạnh nhân", price: 5000 },
        { name: "Nhiều đá", price: 0 },
        { name: "Ít đá", price: 0 },
        { name: "Muỗng nhựa", price: 0 },
      ],
    },
  },
};

window.products = products;
