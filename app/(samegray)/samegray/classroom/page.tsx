import { Lesson, type LessonText } from "@/components/samegray/lesson";

export const metadata = { title: "Classroom", description: "Three lessons about seeing that need paper, scissors and a class. Each prints on one sheet.", alternates: { canonical: "/samegray/classroom" } };

const lessons: LessonText[] = [
  {
    title: "One gray, two papers", ages: "Ages 7 and up, 20 minutes", bring: "gray card, scissors, and paper in strong colors", picture: "gray",
    steps: ["Cut two squares from the same gray card, as wide as a thumb.", "Lay one in the middle of a yellow sheet and one in the middle of a blue sheet.", "Everybody writes down which square is darker, without talking.", "Slide the squares together until they touch. Then slide them apart and look again."],
    ask: "Ask: now that you know, can you make yourself see them the same?",
  },
  {
    title: "Measure your blind spot", ages: "Ages 11 and up, 30 minutes", bring: "this sheet, a ruler and a partner", picture: "hole",
    steps: ["Cover your left eye. Look at the cross with your right eye.", "Start with the sheet at arm’s length and bring it slowly closer until the dot vanishes.", "Your partner measures from your eye to the sheet, and from the cross to the dot.", "Divide the second number by the first. That is the tangent of the angle. Most people get an angle of about 15 degrees."],
    ask: "Ask: why does nobody walk around with a hole in the picture?",
  },
  {
    title: "How wide is color?", ages: "Ages 9 and up, 25 minutes", bring: "colored pencils, a chair and a helper", picture: "edge",
    steps: ["Sit down and stare at a mark on the wall. Don’t look away from it.", "A helper holds a pencil far out to your side and moves it slowly toward the mark.", "Say when you notice it, when you can name its color, and when you can read what is printed on it.", "Mark the three places on the floor with tape. Swap, and use another color."],
    ask: "Ask: which came first, and which came last? Was it the same for everybody?",
  },
];

export default function Page() {
  return (
    <div className="class">
      <h1>No screens needed.</h1>
      <p className="lede">Three lessons about seeing, for a table, some paper and a class that doesn’t believe you. Each one prints on a single sheet.</p>
      {lessons.map((l) => <Lesson key={l.title} lesson={l} />)}
    </div>
  );
}
