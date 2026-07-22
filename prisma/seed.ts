import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 创建管理员
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@minimall.com" },
    update: {},
    create: {
      email: "admin@minimall.com",
      name: "管理员",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("Admin created:", admin.email);

  // 创建测试用户
  const userPassword = await bcrypt.hash("user123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@minimall.com" },
    update: {},
    create: {
      email: "user@minimall.com",
      name: "测试用户",
      passwordHash: userPassword,
      role: "USER",
    },
  });
  console.log("User created:", user.email);

  // 创建分类
  const categories = [
    { name: "电子产品", slug: "electronics", description: "手机、电脑、数码配件等" },
    { name: "服装鞋帽", slug: "clothing", description: "衣服、鞋子、帽子等" },
    { name: "食品饮料", slug: "food", description: "零食、饮料、生鲜等" },
    { name: "图书文具", slug: "books", description: "书籍、文具、办公用品等" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log("Categories created");

  const allCategories = await prisma.category.findMany();

  // 创建商品
  const products = [
    { name: "无线蓝牙耳机", description: "高品质降噪蓝牙耳机，续航30小时", price: 29900, image: "/products/earphone.jpg", stock: 100, categoryId: allCategories[0].id },
    { name: "机械键盘", description: "青轴机械键盘，RGB背光，87键", price: 19900, image: "/products/keyboard.jpg", stock: 50, categoryId: allCategories[0].id },
    { name: "简约T恤", description: "纯棉圆领短袖T恤，多色可选", price: 5900, image: "/products/tshirt.jpg", stock: 200, categoryId: allCategories[1].id },
    { name: "运动跑鞋", description: "轻便透气跑步鞋，减震防滑", price: 39900, image: "/products/shoes.jpg", stock: 80, categoryId: allCategories[1].id },
    { name: "坚果礼盒", description: "每日坚果混合装，30袋独立包装", price: 8900, image: "/products/nuts.jpg", stock: 150, categoryId: allCategories[2].id },
    { name: "TypeScript编程指南", description: "TypeScript权威指南，从入门到精通", price: 6900, image: "/products/typescript-book.jpg", stock: 60, categoryId: allCategories[3].id },
    { name: "USB-C充电线", description: "快充数据线，1.5米，编织材质", price: 2900, image: "/products/cable.jpg", stock: 300, categoryId: allCategories[0].id },
    { name: "帆布双肩包", description: "大容量学生书包，防泼水", price: 12900, image: "/products/backpack.jpg", stock: 40, categoryId: allCategories[1].id },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }
  console.log("Products created:", products.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
