import type { Sheet } from "@/components/home/pieces";

/** What a group might do, what its name is built from on the home page, and the sketch of a website that comes out of it. */
export type Cause = {
  id: "garden" | "tutoring" | "pantry" | "sports" | "rescue";
  label: string;
  made: string;
  sheet: Sheet;
  shadow: [number, number, number];
  sketch: { name: string; line: string; action: string; menu: string[]; rows: [string, string][] };
};

export const causes: Cause[] = [
  {
    id: "garden", label: "Garden", made: "flowers", sheet: { src: "/pieces/garden.webp", long: 1, size: 1 }, shadow: [0.03, 0.1, 0.3],
    sketch: { name: "Good Causes Garden", line: "Forty plots, one hose, room for you.", action: "Ask for a plot", menu: ["Plots", "Dig days", "Seed swap"], rows: [["Saturday", "Dig day, 9 AM"], ["Tuesday", "Seed swap, 6 PM"], ["Sunday", "Harvest table, noon"]] },
  },
  {
    id: "tutoring", label: "Tutoring", made: "pencils", sheet: { src: "/pieces/tutoring.webp", long: 4.6, size: 1 }, shadow: [0.32, 0.05, 0.16],
    sketch: { name: "Good Causes Tutoring", line: "Homework is easier with company.", action: "Find a tutor", menu: ["Subjects", "Hours", "Become a tutor"], rows: [["Math", "Mon and Wed, 4 PM"], ["Reading", "Tuesday, 4 PM"], ["Science", "Thursday, 5 PM"]] },
  },
  {
    id: "pantry", label: "Food pantry", made: "fruit", sheet: { src: "/pieces/pantry.webp", long: 1, size: 1 }, shadow: [0.16, 0.06, 0.36],
    sketch: { name: "Good Causes Pantry", line: "Dinner is on the shelf. Come in.", action: "Plan a visit", menu: ["Get food", "Give food", "Hours"], rows: [["Wednesday", "4 to 7 PM"], ["Saturday", "10 AM to 1 PM"], ["Bring", "Just a bag"]] },
  },
  {
    id: "sports", label: "Youth sports", made: "tennis balls", sheet: { src: "/pieces/sports.webp", long: 1, size: 1 }, shadow: [0.28, 0.05, 0],
    sketch: { name: "Good Causes Tennis", line: "Bring sneakers. We have the rackets.", action: "Join a session", menu: ["Sessions", "Coaches", "Gear"], rows: [["Ages 6 to 9", "Saturday, 9 AM"], ["Ages 10 to 13", "Saturday, 10 AM"], ["Teens", "Friday, 5 PM"]] },
  },
  {
    id: "rescue", label: "Animal rescue", made: "dog biscuits", sheet: { src: "/pieces/rescue.webp", long: 1.9, size: 1 }, shadow: [0, 0.16, 0.16],
    sketch: { name: "Good Causes Rescue", line: "Somebody here already likes you.", action: "Meet the dogs", menu: ["Adopt", "Foster", "Walk a dog"], rows: [["Biscuit", "Three, naps a lot"], ["Moose", "Seven, very polite"], ["Olive", "One, no brakes"]] },
  },
];
