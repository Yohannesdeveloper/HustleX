import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, KeyRound, ArrowRight } from "lucide-react";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import apiService from "../services/api";
import AdminLayout from "../components/AdminLayout";

const SECRET_ID = (import.meta as any).env?.VITE_BLOG_ADMIN_CODE || "BlogPost123";

const BlogAdmin: React.FC = () => {
  const navigate = useNavigate();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const [idInput, setIdInput] = useState("");
  const [hasAccess, setHasAccess] = useState(
    localStorage.getItem("blogAdminAccess") === "true"
  );
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Technology");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [readTime, setReadTime] = useState("1 min read");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    setReadTime(`${Math.max(1, Math.ceil(words / 200))} min read`);
  }, [content]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (idInput === SECRET_ID) {
      setHasAccess(true);
      localStorage.setItem("blogAdminAccess", "true");
      // Store admin code for backend header bypass
      localStorage.setItem("adminCode", idInput);
      setError("");
      navigate("/admin/blog");
    } else {
      setError("Invalid ID");
    }
  };

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setImageFile(f);
      const r = new FileReader();
      r.onload = (ev) => setImagePreview(ev.target?.result as string);
      r.readAsDataURL(f);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      if (!apiService.isAuthenticated()) {
        setError("Please log in to publish a blog post");
        navigate("/signup?redirect=/admin/blog");
        return;
      }

      let imageUrl: string | undefined = undefined;
      if (imageFile) {
        const res = await apiService.uploadBlogImage(imageFile);
        imageUrl = res.fileUrl;
      }

      await apiService.createBlog({
        title,
        content,
        category,
        readTime: String(Math.max(1, Math.ceil(content.trim().split(/\s+/).filter(Boolean).length / 200))),
        imageUrl,
      });
      setSuccess("Published successfully");
      setTitle("");
      setContent("");
      setCategory("Technology");
      setImageFile(null);
      setImagePreview(null);
      setTimeout(() => navigate("/blog"), 800);
    } catch (err: any) {
      const data = err?.response?.data;
      const validationErrors = data?.errors?.map((e: any) => e.msg).join(', ');
      const msg = validationErrors || data?.message || err?.message || "Failed to publish";
      console.error('Blog create error:', data || err);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!hasAccess) {
    return (
      <AdminLayout
        title="Blog Studio"
        subtitle="Verify your Admin Blog ID to publish and manage articles"
        icon={<FileText className="w-6 h-6" />}
      >
        <div className="max-w-md mx-auto pt-8">
          <div
            className={`rounded-2xl border p-6 sm:p-8 backdrop-blur-xl ${
              darkMode
                ? "bg-white/[0.03] border-cyan-500/25 shadow-[0_0_40px_rgba(6,182,212,0.08)]"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <div className="flex items-center gap-3 mb-5">
              <div
                className={`p-2.5 rounded-xl border ${
                  darkMode
                    ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-400"
                    : "bg-cyan-50 border-cyan-200 text-cyan-600"
                }`}
              >
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                  Admin Blog Verification
                </h2>
                <p className={`text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                  Enter your Admin Blog ID
                </p>
              </div>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
              <input
                type="password"
                value={idInput}
                onChange={(e) => setIdInput(e.target.value)}
                placeholder="Enter Admin Blog ID"
                autoFocus
                className={`w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                  darkMode
                    ? "bg-black/60 text-white border-cyan-500/30 placeholder-gray-500 focus:border-cyan-400"
                    : "bg-slate-50 text-slate-900 border-slate-200 placeholder-slate-400 focus:border-cyan-500 focus:bg-white"
                }`}
              />
              {error && (
                <div className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-black font-bold text-sm transition-all shadow-lg shadow-cyan-500/20"
              >
                <span>{t.secondaryPages?.enterAdminBlog || "Enter Admin Blog"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="Blog Studio"
      subtitle="Create and publish new articles on HustleX"
      icon={<FileText className="w-6 h-6" />}
    >
      <main
        className={`max-w-5xl mx-auto rounded-2xl border p-6 sm:p-8 backdrop-blur-xl ${
          darkMode
            ? "bg-white/[0.03] border-cyan-500/20"
            : "bg-white border-slate-200 shadow-sm"
        }`}
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className={`text-xl font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
            New Blog Post
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate("/blog?manage=true")}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                darkMode
                  ? "bg-white/5 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15"
                  : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-cyan-50 hover:text-cyan-700"
              }`}
            >
              Manage Blogs
            </button>
            <button
              type="button"
              onClick={() => navigate("/blog")}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-black text-xs font-bold transition-all"
            >
              View Blog
            </button>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-cyan-300" : "text-slate-700"}`}>{t.secondaryPages?.title || "Title"}</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter title"
              required
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                darkMode
                  ? "bg-black/60 text-white border-cyan-500/30 placeholder-gray-500"
                  : "bg-slate-50 text-slate-900 border-slate-200 placeholder-slate-400 focus:bg-white"
              }`}
            />
          </div>

          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-cyan-300" : "text-slate-700"}`}>{t.secondaryPages?.category || "Category"}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                darkMode
                  ? "bg-black/60 text-white border-cyan-500/30"
                  : "bg-slate-50 text-slate-900 border-slate-200 focus:bg-white"
              }`}
            >
              {[
                "Technology",
                "Design",
                "Business",
                "Lifestyle",
                "Tutorial",
                "News",
                "AI & Machine Learning",
                "Data Science",
                "Programming",
                "Product",
                "Startups",
                "Marketing",
                "Remote Work",
                "Education",
                "Health",
                "Finance",
                "Case Study",
                "Interview",
                "Opinion",
                "Guides",
                "Announcements",
                "Food & Cooking",
                "Drinks & Beverages",
                "Media & Entertainment",
                "Sports & Fitness",
                "Travel",
                "Photography",
                "Music",
                "Movies & TV",
                "Gaming",
                "Fashion & Beauty",
                "Parenting",
                "Relationships",
                "Personal Development",
                "Environment & Sustainability",
                "Politics",
                "Science",
                "Books & Literature",
                "Automotive",
                "Real Estate",
                "Cryptocurrency",
                "Web3 & Blockchain",
                "Art & Creativity",
                "Pets & Animals",
                "DIY & Crafts",
                "Home & Garden",
                "Career Development",
                "Productivity",
                "Mental Health",
                "Wellness & Spa",
                "Entrepreneurship",
                "Social Media",
                "E-commerce",
                "SaaS",
                "Mobile Apps",
                "Cloud Computing",
                "Cybersecurity",
                "DevOps",
                "UX/UI Design",
                "Content Writing",
                "SEO & Analytics",
                "Video Production",
                "Podcasting",
                "Freelancing",
                "Culture & Society",
                "History",
                "Philosophy",
                "Religion & Spirituality",
                "Law & Legal",
                "Architecture",
                "Interior Design",
                "Agriculture & Farming",
                "Economics",
                "Psychology",
                "Meditation & Mindfulness",
                "Yoga",
                "Nutrition & Diet",
                "Fitness Training",
                "Running & Marathon",
                "Cycling",
                "Swimming",
                "Martial Arts",
                "Dance",
                "Theater & Performing Arts",
                "Comedy",
                "Stand-up",
                "Craft Beer & Wine",
                "Coffee & Tea",
                "Street Food",
                "Vegan & Vegetarian",
                "Baking & Pastry",
                "BBQ & Grilling",
                "Seafood",
                "International Cuisine",
                "Desserts & Sweets",
                "Aviation & Aerospace",
                "Space & Astronomy",
                "Physics",
                "Chemistry",
                "Biology",
                "Medicine",
                "Nursing",
                "Pharmacy",
                "Dentistry",
                "Veterinary",
                "Marine Biology",
                "Geology",
                "Meteorology",
                "Robotics",
                "Engineering",
                "Mechanical Engineering",
                "Electrical Engineering",
                "Civil Engineering",
                "Software Engineering",
                "Chemical Engineering",
                "Mathematics",
                "Statistics",
                "Quantum Computing",
                "Nanotechnology",
                "Biotechnology",
                "Genetics",
                "Neuroscience",
                "Investing & Stock Market",
                "Insurance",
                "Banking",
                "Trading & Forex",
                "Personal Finance",
                "Retirement Planning",
                "Tax Planning",
                "Accounting",
                "Auditing",
                "Nonprofit & Charity",
                "Human Rights",
                "Social Justice",
                "Immigration",
                "International Relations",
                "Military & Defense",
                "Public Policy",
                "Urban Planning",
                "Smart Cities",
                "Renewable Energy",
                "Solar Power",
                "Wind Energy",
                "Electric Vehicles",
                "Climate Change",
                "Conservation",
                "Wildlife",
                "Recycling & Waste Management",
                "Sustainable Living",
                "Zero Waste",
                "Minimalism",
                "Tiny Houses",
                "Van Life",
                "Digital Nomad",
                "Expat Living",
                "Study Abroad",
                "Language Learning",
                "Teaching & Tutoring",
                "Online Learning",
                "Higher Education",
                "Homeschooling",
                "Early Childhood Education",
                "Special Education",
                "STEM Education",
                "EdTech",
                "Competitive Exams",
                "Scholarships",
                "Student Life",
                "Greek Life",
                "College Sports",
                "Professional Sports",
                "Olympic Sports",
                "Fantasy Sports",
                "Sports Analytics",
                "Extreme Sports",
                "Adventure Travel",
                "Luxury Travel",
                "Budget Travel",
                "Solo Travel",
                "Family Travel",
                "Backpacking",
                "Camping & Hiking",
                "Beach & Ocean",
                "Mountain & Skiing",
                "Road Trips",
                "Cruises",
                "Hotels & Hospitality",
                "Airlines",
                "Travel Hacking",
                "Digital Photography",
                "Film Photography",
                "Portrait Photography",
                "Landscape Photography",
                "Wedding Photography",
                "Wildlife Photography",
                "Street Photography",
                "Drone Photography",
                "Mobile Photography",
                "Photo Editing",
                "Videography",
                "Animation",
                "Graphic Design",
                "Web Design",
                "Logo Design",
                "Typography",
                "Illustration",
                "3D Modeling",
                "Game Design",
                "Level Design",
                "Character Design",
                "Sound Design",
                "Music Production",
                "DJing",
                "Audio Engineering",
                "Songwriting",
                "Classical Music",
                "Rock & Metal",
                "Hip Hop & Rap",
                "Electronic & EDM",
                "Jazz & Blues",
                "Country & Folk",
                "K-Pop & J-Pop",
                "Latin Music",
                "Reggae",
                "Concert Reviews",
                "Music Festivals",
                "Indie Films",
                "Documentaries",
                "Anime",
                "TV Series Reviews",
                "Netflix & Streaming",
                "Film Criticism",
                "Screenwriting",
                "Acting",
                "Directing",
                "Cinematography",
                "PC Gaming",
                "Console Gaming",
                "Mobile Gaming",
                "Esports",
                "Game Reviews",
                "Gaming Hardware",
                "Retro Gaming",
                "Board Games",
                "Card Games",
                "Puzzle Games",
                "RPG",
                "FPS",
                "MOBA",
                "Battle Royale",
                "Simulation Games",
                "Strategy Games",
                "Indie Games"
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-cyan-300" : "text-slate-700"}`}>Featured Image</label>
            <input type="file" accept="image/*" onChange={onImageChange} className={`block text-sm ${darkMode ? "text-gray-300" : "text-slate-700"}`} />
            {imagePreview && (
              <img src={imagePreview} alt="preview" className={`w-full max-h-72 object-contain rounded-xl mt-3 border ${darkMode ? "bg-black/50 border-cyan-500/20" : "bg-slate-100 border-slate-200"}`} />
            )}
          </div>

          <div>
            <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-cyan-300" : "text-slate-700"}`}>Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={12}
              placeholder="Write your content..."
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                darkMode
                  ? "bg-black/60 text-white border-cyan-500/30 placeholder-gray-500"
                  : "bg-slate-50 text-slate-900 border-slate-200 placeholder-slate-400 focus:bg-white"
              }`}
            />
            <div className={`text-xs mt-1.5 ${darkMode ? "text-gray-400" : "text-slate-500"}`}>{readTime}</div>
          </div>

          {error && <div className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">{error}</div>}
          {success && <div className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl">{success}</div>}

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-black font-bold text-sm transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-60"
          >
            {loading ? "Publishing…" : "Publish"}
          </button>
        </form>
      </main>
    </AdminLayout>
  );
};

export default BlogAdmin;


