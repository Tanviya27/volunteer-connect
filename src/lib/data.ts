export const CAUSES = ["Environment", "Education", "Community", "Healthcare", "Animal Welfare"] as const;
export type Cause = (typeof CAUSES)[number];
export const SKILLS = ["Teaching", "Gardening", "First Aid", "Design", "Cooking", "Driving", "Coding", "Photography", "Event Planning", "Animal Care", "Translation", "Fundraising"];
export const LOCATIONS = ["Portland, OR", "Seattle, WA", "San Francisco, CA", "Austin, TX", "Remote"];

export type AppStatus = "pending" | "approved" | "rejected" | "completed" | "withdrawn";

export interface Opportunity {
  id: string; title: string; org: string; cause: Cause; description: string;
  requirements: string[]; skills: string[]; date: string; time: string; location: string;
  remote: boolean; commitment: string; hours: number; capacity: number; filled: number;
  image: string; featured: boolean;
}
export interface VEvent {
  id: string; title: string; cause: Cause; description: string; date: string; time: string;
  location: string; capacity: number; registered: number; image: string;
}
export interface Application {
  id: string; oppId: string; applicant: string; email: string; mine: boolean;
  status: AppStatus; appliedAt: string; message: string;
}
export interface Profile {
  name: string; email: string; bio: string; skills: string[]; interests: Cause[]; location: string;
}
export interface Activity { id: string; text: string; at: string; kind: "apply" | "event" | "hours" | "save" | "profile" }
export interface HistoryItem { id: string; title: string; org: string; date: string; hours: number }

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;
const d = (offset: number) => { const x = new Date(); x.setDate(x.getDate() + offset); return x.toISOString().slice(0, 10); };

export const seedOpportunities: Opportunity[] = [
  { id: "o1", title: "Riverside Tree Planting Day", org: "Green Roots Collective", cause: "Environment", description: "Help us plant 500 native trees along the Willamette riverbank to restore habitat, prevent erosion and cool our neighborhoods. Tools, gloves and snacks provided.", requirements: ["Comfortable outdoors for 4 hours", "Closed-toe shoes", "Ages 14+"], skills: ["Gardening"], date: d(4), time: "9:00 AM – 1:00 PM", location: "Portland, OR", remote: false, commitment: "4 hours", hours: 4, capacity: 40, filled: 27, image: img("photo-1542601906990-b4d3fb778b09"), featured: true },
  { id: "o2", title: "After-School Reading Buddy", org: "Bright Pages Literacy", cause: "Education", description: "Read one-on-one with 2nd and 3rd graders to build confidence and a lifelong love of books. Training session provided on your first day.", requirements: ["Background check", "Weekly commitment for 8 weeks"], skills: ["Teaching"], date: d(7), time: "3:30 PM – 5:00 PM", location: "Seattle, WA", remote: false, commitment: "1.5 hrs / week", hours: 1.5, capacity: 20, filled: 14, image: img("photo-1497633762265-9d179a990aa6"), featured: true },
  { id: "o3", title: "Community Food Pantry Shift", org: "Neighbors Table", cause: "Community", description: "Sort donations, pack grocery boxes and greet families at our weekly pantry distribution serving 300+ households.", requirements: ["Able to lift 20 lbs", "Friendly attitude"], skills: ["Cooking", "Event Planning"], date: d(2), time: "10:00 AM – 2:00 PM", location: "Austin, TX", remote: false, commitment: "4 hours", hours: 4, capacity: 25, filled: 22, image: img("photo-1593113598332-cd288d649433"), featured: true },
  { id: "o4", title: "Clinic Welcome Desk Volunteer", org: "Open Door Health", cause: "Healthcare", description: "Be the friendly first face patients see at our free community clinic. Help with check-in, wayfinding and translation support.", requirements: ["HIPAA training (provided)", "Spanish a plus"], skills: ["Translation", "First Aid"], date: d(9), time: "8:00 AM – 12:00 PM", location: "San Francisco, CA", remote: false, commitment: "4 hrs / week", hours: 4, capacity: 10, filled: 6, image: img("photo-1576091160550-2173dba999ef"), featured: false },
  { id: "o5", title: "Shelter Dog Walking & Socialization", org: "Happy Tails Rescue", cause: "Animal Welfare", description: "Walk, play with and socialize shelter dogs to help them get adopted faster. Orientation required before your first walk.", requirements: ["Ages 16+", "Orientation session"], skills: ["Animal Care"], date: d(3), time: "4:00 PM – 6:00 PM", location: "Portland, OR", remote: false, commitment: "2 hours", hours: 2, capacity: 15, filled: 9, image: img("photo-1548199973-03cce0bbc87b"), featured: true },
  { id: "o6", title: "Remote STEM Homework Tutor", org: "CodeBridge Youth", cause: "Education", description: "Tutor middle schoolers in math and intro coding over video. Flexible evening slots, curriculum provided.", requirements: ["Reliable internet", "Comfort with algebra"], skills: ["Coding", "Teaching"], date: d(6), time: "6:00 PM – 7:30 PM", location: "Remote", remote: true, commitment: "1.5 hrs / week", hours: 1.5, capacity: 30, filled: 11, image: img("photo-1509062522246-3755977927d7"), featured: false },
  { id: "o7", title: "Nonprofit Brand Design Sprint", org: "Make Good Studio", cause: "Community", description: "Join a two-week remote design sprint creating flyers and social graphics for small local nonprofits.", requirements: ["Portfolio link", "Figma or Canva"], skills: ["Design", "Photography"], date: d(12), time: "Flexible", location: "Remote", remote: true, commitment: "6 hours total", hours: 6, capacity: 12, filled: 4, image: img("photo-1559136555-9303baea8ebd"), featured: false },
  { id: "o8", title: "Beach Cleanup & Microplastics Survey", org: "Blue Coast Alliance", cause: "Environment", description: "Collect litter and log microplastic samples for a citizen-science study tracking coastal pollution.", requirements: ["Sun protection", "Ages 12+ with guardian"], skills: ["Photography"], date: d(10), time: "8:30 AM – 11:30 AM", location: "San Francisco, CA", remote: false, commitment: "3 hours", hours: 3, capacity: 60, filled: 31, image: img("photo-1618477461853-cf6ed80faba5"), featured: false },
  { id: "o9", title: "Senior Grocery Delivery Driver", org: "Neighbors Table", cause: "Healthcare", description: "Deliver groceries and prescriptions to homebound seniors and check in with a friendly chat.", requirements: ["Valid driver's license", "Own vehicle"], skills: ["Driving"], date: d(5), time: "1:00 PM – 4:00 PM", location: "Austin, TX", remote: false, commitment: "3 hrs / week", hours: 3, capacity: 18, filled: 18, image: img("photo-1584515933487-779824d29309"), featured: false },
];

export const seedEvents: VEvent[] = [
  { id: "e1", title: "Volunteer Kickoff Mixer", cause: "Community", description: "Meet local organizers, learn about upcoming projects and grab free coffee.", date: d(1), time: "6:00 PM", location: "Portland, OR", capacity: 120, registered: 84, image: img("photo-1529156069898-49953e39b3ac") },
  { id: "e2", title: "Urban Garden Build Weekend", cause: "Environment", description: "Build raised beds for a new community garden in two days.", date: d(8), time: "9:00 AM", location: "Seattle, WA", capacity: 50, registered: 33, image: img("photo-1416879595882-3373a0480b5b") },
  { id: "e3", title: "Free Health Screening Fair", cause: "Healthcare", description: "Support nurses running free blood pressure and vision screenings.", date: d(13), time: "10:00 AM", location: "San Francisco, CA", capacity: 40, registered: 21, image: img("photo-1532938911079-1b06ac7ceec7") },
  { id: "e4", title: "Adopt-a-Pet Saturday", cause: "Animal Welfare", description: "Help run adoption booths, walk dogs and greet families.", date: d(16), time: "11:00 AM", location: "Austin, TX", capacity: 30, registered: 12, image: img("photo-1450778869180-41d0601e046e") },
];

export const seedApplications: Application[] = [
  { id: "a1", oppId: "o2", applicant: "Alex Rivera", email: "alex@example.com", mine: true, status: "approved", appliedAt: d(-6), message: "I love reading with kids!" },
  { id: "a2", oppId: "o4", applicant: "Alex Rivera", email: "alex@example.com", mine: true, status: "pending", appliedAt: d(-2), message: "I speak Spanish fluently." },
  { id: "a3", oppId: "o8", applicant: "Alex Rivera", email: "alex@example.com", mine: true, status: "completed", appliedAt: d(-20), message: "" },
  { id: "a4", oppId: "o1", applicant: "Priya Shah", email: "priya@example.com", mine: false, status: "pending", appliedAt: d(-1), message: "Gardener for 10 years." },
  { id: "a5", oppId: "o1", applicant: "Marcus Lee", email: "marcus@example.com", mine: false, status: "approved", appliedAt: d(-3), message: "Bringing two friends." },
  { id: "a6", oppId: "o3", applicant: "Jenna Brooks", email: "jenna@example.com", mine: false, status: "pending", appliedAt: d(-1), message: "" },
  { id: "a7", oppId: "o5", applicant: "Omar Haddad", email: "omar@example.com", mine: false, status: "approved", appliedAt: d(-4), message: "Have two dogs at home." },
  { id: "a8", oppId: "o2", applicant: "Sofia Chen", email: "sofia@example.com", mine: false, status: "rejected", appliedAt: d(-5), message: "" },
];

export const seedProfile: Profile = {
  name: "Alex Rivera", email: "alex@example.com",
  bio: "Weekend gardener and lifelong learner who believes small actions add up.",
  skills: ["Teaching", "Gardening", "Translation"], interests: ["Environment", "Education"], location: "Portland, OR",
};

export const seedHistory: HistoryItem[] = [
  { id: "h1", title: "Beach Cleanup & Microplastics Survey", org: "Blue Coast Alliance", date: d(-18), hours: 3 },
  { id: "h2", title: "Holiday Meal Packing", org: "Neighbors Table", date: d(-32), hours: 5 },
  { id: "h3", title: "Library Book Sort", org: "Bright Pages Literacy", date: d(-45), hours: 4 },
  { id: "h4", title: "Park Trail Restoration", org: "Green Roots Collective", date: d(-60), hours: 6 },
  { id: "h5", title: "Reading Buddy (4 sessions)", org: "Bright Pages Literacy", date: d(-8), hours: 6 },
];

export const seedWeekly = [
  { day: "Mon", hours: 1 }, { day: "Tue", hours: 0 }, { day: "Wed", hours: 1.5 }, { day: "Thu", hours: 0.5 },
  { day: "Fri", hours: 0 }, { day: "Sat", hours: 4 }, { day: "Sun", hours: 2 },
];

export const seedActivity: Activity[] = [
  { id: "ac1", text: "Application approved: After-School Reading Buddy", at: d(-1), kind: "apply" },
  { id: "ac2", text: "Logged 3 hours at Beach Cleanup", at: d(-3), kind: "hours" },
  { id: "ac3", text: "Registered for Volunteer Kickoff Mixer", at: d(-4), kind: "event" },
  { id: "ac4", text: "Saved Shelter Dog Walking", at: d(-5), kind: "save" },
];
