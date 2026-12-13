import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const categories = [
  ["Elektrik ustası","elektrik-ustasi","Elektrik xətlərinin quraşdırılması və təmiri"],
  ["Santexnik","santexnik","Su və kanalizasiya işləri"],
  ["Kondisioner ustası","kondisioner-ustasi","Kondisioner quraşdırılması və servisi"],
  ["Mebel ustası","mebel-ustasi","Mebel hazırlanması və təmiri"],
  ["Ev təmiri","ev-temiri","Mənzil və ev təmiri"],
  ["Boya ustası","boya-ustasi","Daxili və xarici rəngləmə"],
  ["Kompüter ustası","komputer-ustasi","Kompüter və noutbuk servisi"],
  ["Digər xidmətlər","diger-xidmetler","Müxtəlif məişət xidmətləri"]
];
async function main() {
  const categoryRecords = {};
  for (const [name,slug,description] of categories) {
    categoryRecords[slug] = await prisma.category.upsert({ where:{slug}, update:{}, create:{name,slug,description} });
  }
  const adminHash = await bcrypt.hash("Admin12345!",12);
  await prisma.user.upsert({ where:{email:"admin@ustatap.az"}, update:{}, create:{fullName:"USTA TAP Admin",email:"admin@ustatap.az",passwordHash:adminHash,role:"ADMIN"} });
  const demoHash = await bcrypt.hash("UstaTap123!",12);
  const demoMasters = [
    { email:"kamran@ustatap.az", fullName:"Kamran Məmmədov", city:"Bakı", title:"Elektrik və elektrik xətləri üzrə usta", bio:"Mənzil və obyektlərdə elektrik xətlərinin quraşdırılması, nasazlıqların aşkarlanması və təhlükəsiz təmiri üzrə təcrübəli usta.", years:8, slug:"elektrik-ustasi", rating:4.8 },
    { email:"ramin@ustatap.az", fullName:"Ramin Əliyev", city:"Bakı", title:"Peşəkar santexnik xidmətləri", bio:"Su xətlərinin çəkilməsi, kran və qarışdırıcıların dəyişdirilməsi, sızmaların aradan qaldırılması və sanitar qovşaqların quraşdırılması.", years:6, slug:"santexnik", rating:4.9 },
    { email:"elvin@ustatap.az", fullName:"Elvin Həsənov", city:"Sumqayıt", title:"Kondisioner quraşdırılması və servisi", bio:"Kondisionerlərin quraşdırılması, təmizlənməsi, freon yoxlanışı və mövsümi texniki baxış xidmətləri.", years:5, slug:"kondisioner-ustasi", rating:4.7 }
  ];
  for (const m of demoMasters) {
    const user = await prisma.user.upsert({
      where:{email:m.email}, update:{}, create:{fullName:m.fullName,email:m.email,passwordHash:demoHash,role:"MASTER",city:m.city}
    });
    await prisma.masterProfile.upsert({
      where:{userId:user.id}, update:{}, create:{
        userId:user.id,categoryId:categoryRecords[m.slug].id,title:m.title,
        bio:m.bio,experienceYears:m.years,city:m.city,verified:true,rating:m.rating,reviewCount:0
      }
    });
  }
  console.log("Seed tamamlandı.");
  console.log("Admin: admin@ustatap.az / Admin12345!");
  console.log("Demo ustalar: kamran@ustatap.az, ramin@ustatap.az, elvin@ustatap.az");
  console.log("Demo usta şifrəsi: UstaTap123!");
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());
