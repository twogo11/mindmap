export const chapters = [
  {
    id: "basics",
    title: "Үндсэн ойлголт",
    english: "The foundation",
    accent: "#60A5FA",
    items: ["strategy", "management", "environment", "resources", "goals"],
    why: "Стратеги нь зорилгод хүрэх сонголтыг тодорхойлдог. Стратегийн удирдлага тэр сонголтыг орчны үнэлгээ, дотоод чадавх, хэрэгжилт, үр дүнтэй холбоно.",
    diagram: "constellation",
  },
  {
    id: "mission",
    title: "Эрхэм зорилго ба алсын хараа",
    english: "Purpose & direction",
    accent: "#F472B6",
    items: ["mission", "statement", "vision", "volvo"],
    why: "Эрхэм зорилго нь байгууллага яагаад оршдогийг, алсын хараа нь хаана хүрэхийг тодруулна. Хоёрыг ялгаснаар өнөөдрийн үйл ажиллагааг ирээдүйн чиглэлтэй холбоно.",
    diagram: "comparison",
  },
  {
    id: "process",
    title: "Стратегийн удирдлагын үйл явц",
    english: "From purpose to performance",
    accent: "#4ADE80",
    items: ["identify", "external", "internal", "formulate", "implement", "evaluate"],
    why: "Зургаан үе шат нь зорилгоос үр дүн хүртэлх ажлыг нэгтгэнэ. Гадаад ба дотоод шинжилгээ SWOT-д мэдээлэл өгч, улмаар стратеги боловсруулахад хүргэнэ. SWOT нь тусдаа үе шат биш.",
    diagram: "process",
  },
  {
    id: "corporate",
    title: "Корпорацийн стратеги",
    english: "Where do we compete?",
    accent: "#FB923C",
    items: ["growth", "concentration", "vertical", "horizontal", "diversification", "stability", "renewal"],
    why: "Корпорацийн стратеги нь байгууллага ямар бизнес, зах зээлд оролцохоо сонгодог түвшин. Өсөх, одоогийн байр сууриа хадгалах, эсвэл шинэчлэн өөрчлөх сонголтуудыг ялгана.",
    diagram: "tree",
  },
  {
    id: "competitive",
    title: "Өрсөлдөөний стратеги",
    english: "How do we win?",
    accent: "#C084FC",
    items: ["cost", "differentiate", "focus", "sbu"],
    why: "Өрсөлдөөний стратеги нь тодорхой зах зээл дээр хэрхэн үнэ цэнэ бүтээж өрсөлдөхийг сонгоно. SBU нь өөрийн зах зээл, хэрэглэгч, өрсөлдөгчдөө тохируулан энэ сонголтыг хийдэг нэгж юм.",
    diagram: "branches",
  },
  {
    id: "functional",
    title: "Функциональ стратеги",
    english: "Turning strategy into action",
    accent: "#818CF8",
    items: ["marketing", "production", "hr", "finance", "research", "donnelley"],
    why: "Хэлтэс нэгжүүд нэг стратегийг өөр өөр ажлаар дэмжинэ. Маркетингийн амлалт, үйлдвэрлэлийн боломж, ажилтны ур чадвар, санхүүжилт хоорондоо нийцэх шаардлагатай.",
    diagram: "alignment",
  },
  {
    id: "advantage",
    title: "Өрсөлдөөний давуу тал",
    english: "What makes us different?",
    accent: "#EAB308",
    items: ["advantage", "weapons", "benchmark"],
    why: "Давуу тал нь хэрэглэгчид үнэ цэнтэй, өрсөлдөгчөөс ялгарах нөөц ба чадавх дээр тогтоно. Чанар, үйлчилгээ, ур чадвар, инноваци зэрэг сонголтууд стратегийг бодит болгоход тусална.",
    diagram: "sources",
  },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];
export type ChapterTopicId = (typeof chapters)[number]["items"][number];

export const team = [
  { fullName: "Хатанбаатар Эгшиглэн", code: "B26FA1585" },
  { fullName: "Мөнхбат Төгөлдөр", code: "B26FA1521" },
  { fullName: "Баттулга Мандуул", code: "B26FA1552" },
  { fullName: "Баатархүү Үлэмжнасан", code: "B26FA1576" },
  { fullName: "Өнөржаргал Тэргэл", code: "B26FA1524" },
] as const;
