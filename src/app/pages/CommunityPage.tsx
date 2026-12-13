import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EdelweissFlower, FourPointStar } from "../components/common/Visuals";
import {
  Users,
  Heart,
  MessageSquare,
  Shield,
  ArrowRight,
  CheckCircle2,
  X,
  Send,
  MessageCircle,
} from "lucide-react";
import { fadeUpVariants, staggerContainerVariants, modalPanelVariants, overlayBackdropVariants } from "../utils/animations";

const COMMUNITY_FEATURES = [
  {
    icon: Users,
    title: "Parent Support Circles",
    description: "Encouragement and shared experiences from families navigating similar rare condition journeys.",
    tag: "Find connection",
    detail: "Weekly virtual meetups moderated by experienced rare family mentors. Safe, confidential, and empathetic.",
  },
  {
    icon: Heart,
    title: "Caregiver Wellness Guides",
    description: "Practical emotional and mental wellness guidance for supporting yourself while caring for your child.",
    tag: "Care for yourself",
    detail: "Self-care checklists, stress management strategies, and peer counseling designed specifically for rare disease parents.",
  },
  {
    icon: Shield,
    title: "Family Research Advocates",
    description: "Learn how families participate in clinical registries, gene therapy trials, and patient advocacy.",
    tag: "Drive progress",
    detail: "Step-by-step toolkits for sharing patient registry data, advocating at hospital appointments, and connecting with foundation chapters.",
  },
  {
    icon: MessageSquare,
    title: "Moderated Forums",
    description: "Ask questions, share advice, and connect in safe, family-friendly discussion spaces.",
    tag: "Share stories",
    detail: "Searchable discussion boards grouped by condition category, school accommodation tips, and specialist recommendations.",
  },
];

const MEMBER_STORIES = [
  {
    name: "Sarah & Liam",
    condition: "Amyloidosis Advocate",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
    quote: "Finding a community that truly understood our daily struggles changed everything for our family.",
    hearts: 48,
  },
  {
    name: "David M.",
    condition: "Parent & Caregiver",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    quote: "Connecting with other families gave us practical advice on specialist appointments and genetic testing.",
    hearts: 62,
  },
  {
    name: "Elena R.",
    condition: "Patient Advocate",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    quote: "Rare diseases can feel isolating, but here we stand together to advocate for research and better care.",
    hearts: 75,
  },
];

const RECENT_DISCUSSIONS = [
  {
    topic: "Preparing a toddler for genetic blood draw tests without fear",
    author: "Maria K.",
    replies: 14,
    tag: "Caregiver Tips",
  },
  {
    topic: "Navigating school IEP accommodations for metabolic energy fatigue",
    author: "Robert T.",
    replies: 22,
    tag: "School & Advocacy",
  },
  {
    topic: "How we organized our child's 50-page medical binder for ER visits",
    author: "Jessica P.",
    replies: 39,
    tag: "Practical Guides",
  },
];

export default function CommunityPage() {
  const [selectedFeature, setSelectedFeature] = useState<typeof COMMUNITY_FEATURES[0] | null>(null);
  const [likes, setLikes] = useState<Record<number, number>>({ 0: 48, 1: 62, 2: 75 });
  const [hasLiked, setHasLiked] = useState<Record<number, boolean>>({});

  // Discussions state
  const [discussions, setDiscussions] = useState(RECENT_DISCUSSIONS);
  const [isCreatingTopic, setIsCreatingTopic] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicAuthor, setNewTopicAuthor] = useState("");
  const [newTopicTag, setNewTopicTag] = useState("Caregiver Tips");
  const [selectedDiscussion, setSelectedDiscussion] = useState<typeof RECENT_DISCUSSIONS[0] | null>(null);
  const [replyText, setReplyText] = useState("");
  const [joinedSuccess, setJoinedSuccess] = useState(false);
  const [joinEmail, setJoinEmail] = useState("");

  const toggleLike = (index: number) => {
    if (hasLiked[index]) {
      setLikes((prev) => ({ ...prev, [index]: prev[index] - 1 }));
      setHasLiked((prev) => ({ ...prev, [index]: false }));
    } else {
      setLikes((prev) => ({ ...prev, [index]: prev[index] + 1 }));
      setHasLiked((prev) => ({ ...prev, [index]: true }));
    }
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    const author = newTopicAuthor.trim() || "Caregiver Community Member";
    const newEntry = {
      topic: newTopicTitle.trim(),
      author,
      replies: 0,
      tag: newTopicTag,
    };
    setDiscussions((prev) => [newEntry, ...prev]);
    setNewTopicTitle("");
    setNewTopicAuthor("");
    setIsCreatingTopic(false);
  };

  const handleAddReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedDiscussion) return;
    setDiscussions((prev) =>
      prev.map((d) => (d.topic === selectedDiscussion.topic ? { ...d, replies: d.replies + 1 } : d))
    );
    setSelectedDiscussion((prev) => (prev ? { ...prev, replies: prev.replies + 1 } : null));
    setReplyText("");
  };

  const handleJoinCircle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinEmail.trim()) return;
    setJoinedSuccess(true);
    setTimeout(() => {
      setJoinedSuccess(false);
      setSelectedFeature(null);
      setJoinEmail("");
    }, 2000);
  };

  return (
    <div className="relative min-h-screen bg-transparent pb-24 text-[#112250] selection:bg-[#BCE0F5] selection:text-[#112250]">
      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden mx-4 sm:mx-6 lg:mx-8 mt-2 mb-6 rounded-2xl border border-[#112250]/12 shadow-lg bg-[#070D1E]">
        {/* Background Photo & Clean Solid Scrim */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&w=1600&q=80"
            alt="Caregivers and parents sharing supportive connection and encouragement"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#070D1E]/75 pointer-events-none" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20 text-center">
          <p className="text-sm font-semibold text-[#BCE0F5] mb-3">
            Caregiver &amp; Peer Community
          </p>

          {/* Centered Large Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-bold leading-[1.18] text-white max-w-4xl mx-auto"
          >
            You Are Never Alone on Your Rare Journey
          </motion.h1>

          {/* Centered Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="font-sans mt-4 max-w-3xl mx-auto text-base sm:text-lg leading-relaxed text-[#D6E0F5] font-normal"
          >
            RareBridge connects parents, caregivers, and pediatric advocates to share wisdom, emotional support, and practical caregiving advice in a safe, compassionate environment.
          </motion.p>

          {/* Centered Action Button */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setSelectedFeature(COMMUNITY_FEATURES[0])}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-[#112250] hover:bg-[#EDF6FC] transition-colors cursor-pointer"
            >
              <Users className="h-4 w-4 text-[#112250]" />
              <span>Join Parent Support Circle</span>
            </button>
          </div>
        </div>
      </section>

      {/* ================= WAYS TO CONNECT ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="mb-10 text-center max-w-xl mx-auto">
          <p className="text-sm font-semibold text-[#3B507D]">
            Community Resources
          </p>
          <h2 className="mt-1 text-3xl sm:text-4xl font-bold text-[#112250] font-heading">
            Ways to Connect &amp; Participate
          </h2>
        </div>

        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {COMMUNITY_FEATURES.map((feat, i) => {
            const IconComp = feat.icon;
            return (
              <motion.div
                key={i}
                variants={fadeUpVariants}
                onClick={() => setSelectedFeature(feat)}
                className="group cursor-pointer rounded-xl border border-[#112250]/12 bg-white p-6 hover:border-[#112250]/40 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDF6FC] text-[#112250] mb-4 group-hover:bg-[#D6EAF5] transition-colors">
                    <IconComp className="h-5 w-5 text-[#112250]" />
                  </div>
                  <p className="text-xs font-semibold text-[#3B507D]">
                    {feat.tag}
                  </p>
                  <h3 className="font-heading font-bold text-xl text-[#112250] mt-1 group-hover:text-[#243B6B]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3B507D] font-normal leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between text-xs font-semibold text-[#112250]">
                  <span>Explore Circle</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ================= MEMBER STORIES ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white p-8 sm:p-12 border border-[#112250]/12">
          <div className="mb-10 text-center max-w-xl mx-auto">
            <p className="text-sm font-semibold text-[#3B507D]">
              Real Experiences
            </p>
            <h2 className="mt-1 font-heading text-3xl font-bold text-[#112250]">
              Family &amp; Caregiver Voices
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {MEMBER_STORIES.map((story, i) => (
              <div
                key={i}
                className="rounded-xl border border-[#112250]/10 bg-[#F7FBFE] p-6 flex flex-col justify-between hover:bg-white hover:border-[#112250]/30 transition-colors"
              >
                <p className="text-sm text-[#112250]/90 font-normal leading-relaxed mb-5">
                  &ldquo;{story.quote}&rdquo;
                </p>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={story.avatar}
                      alt={story.name}
                      className="h-10 w-10 rounded-full object-cover border border-white"
                    />
                    <div>
                      <h4 className="font-bold text-xs text-[#112250]">{story.name}</h4>
                      <p className="text-xs text-[#3B507D] font-medium">{story.condition}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleLike(i)}
                    className={`flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-lg border transition-colors cursor-pointer ${hasLiked[i]
                      ? "bg-[#D4183D] text-white border-[#D4183D]"
                      : "bg-white text-[#243B6B] border-[#112250]/15 hover:border-[#112250]"
                      }`}
                  >
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    <span>{likes[i]}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RECENT DISCUSSIONS FEED ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white p-8 sm:p-10 border border-[#112250]/12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-sm font-semibold text-[#3B507D]">
                Active Conversations
              </p>
              <h3 className="mt-1 font-heading font-bold text-2xl text-[#112250]">
                Trending Caregiver Discussions
              </h3>
            </div>
            <button
              onClick={() => setIsCreatingTopic(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#112250] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B6B] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Start New Topic</span>
            </button>
          </div>

          <div className="space-y-3">
            {discussions.map((disc, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                aria-label={`Open discussion: ${disc.topic}`}
                onClick={() => setSelectedDiscussion(disc)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedDiscussion(disc);
                  }
                }}
                className="flex items-center justify-between gap-4 rounded-xl bg-[#F7FBFE] p-4 sm:p-5 border border-[#112250]/10 hover:bg-white hover:border-[#112250]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#112250] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="rounded-lg bg-[#112250] p-2.5 text-white shrink-0">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#3B507D]">{disc.tag}</p>
                    <h4 className="font-bold text-sm sm:text-base text-[#112250] mt-0.5">{disc.topic}</h4>
                    <p className="text-xs text-[#3B507D] font-normal">Posted by {disc.author}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-[#243B6B] shrink-0">
                  <MessageCircle className="h-4 w-4" />
                  <span>{disc.replies} replies</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MODAL FOR JOINING CIRCLE ================= */}
      <AnimatePresence>
        {selectedFeature && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto">
            <motion.div
              variants={overlayBackdropVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={() => {
                setSelectedFeature(null);
                setJoinedSuccess(false);
              }}
              className="fixed inset-0 bg-[#112250]/65"
            />

            <motion.div
              variants={modalPanelVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="relative w-full max-w-lg rounded-2xl border border-[#112250]/15 bg-white p-6 sm:p-8 shadow-2xl z-10 my-auto"
            >
              <button
                onClick={() => {
                  setSelectedFeature(null);
                  setJoinedSuccess(false);
                }}
                className="absolute top-5 right-5 rounded-lg bg-[#EDF6FC] p-2 text-[#112250] hover:bg-[#D6EAF5] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              <p className="text-xs font-semibold text-[#3B507D]">
                {selectedFeature.tag}
              </p>

              <h3 className="font-heading font-bold text-2xl text-[#112250] mt-1">
                {selectedFeature.title}
              </h3>

              <p className="mt-3 text-sm text-[#3B507D] leading-relaxed font-normal">
                {selectedFeature.detail}
              </p>

              {joinedSuccess ? (
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Your invitation to join this circle has been sent.</span>
                </div>
              ) : (
                <form onSubmit={handleJoinCircle} className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#112250]">Express Interest to Join</label>
                    <input
                      type="email"
                      required
                      value={joinEmail}
                      onChange={(e) => setJoinEmail(e.target.value)}
                      placeholder="Enter your email address..."
                      className="w-full rounded-xl border border-[#112250]/20 bg-[#F7FBFE] px-3.5 py-2.5 text-sm text-[#112250] outline-none font-medium focus:bg-white focus:border-[#112250]"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-[#112250] px-6 py-3 text-sm font-semibold text-white hover:bg-[#243B6B] transition-colors cursor-pointer"
                    >
                      Join Circle
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= MODAL FOR CREATING TOPIC ================= */}
      <AnimatePresence>
        {isCreatingTopic && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto">
            <motion.div
              variants={overlayBackdropVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={() => setIsCreatingTopic(false)}
              className="fixed inset-0 bg-[#112250]/65"
            />

            <motion.div
              variants={modalPanelVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="relative w-full max-w-lg rounded-2xl border border-[#112250]/15 bg-white p-6 sm:p-8 shadow-2xl z-10 my-auto"
            >
              <button
                onClick={() => setIsCreatingTopic(false)}
                className="absolute top-5 right-5 rounded-lg bg-[#EDF6FC] p-2 text-[#112250] hover:bg-[#D6EAF5] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="font-heading font-bold text-2xl text-[#112250]">
                Start a New Discussion
              </h3>
              <p className="mt-1 text-sm text-[#3B507D] font-normal">
                Share questions, tips, or experiences with rare disease caregivers worldwide.
              </p>

              <form onSubmit={handleCreateTopic} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#112250] mb-1">Topic Title</label>
                  <input
                    type="text"
                    required
                    value={newTopicTitle}
                    onChange={(e) => setNewTopicTitle(e.target.value)}
                    placeholder="e.g. Tips for managing daily therapy schedules..."
                    className="w-full rounded-xl border border-[#112250]/20 bg-[#F7FBFE] px-3.5 py-2.5 text-sm text-[#112250] outline-none font-medium focus:bg-white focus:border-[#112250]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#112250] mb-1">Your Name</label>
                    <input
                      type="text"
                      value={newTopicAuthor}
                      onChange={(e) => setNewTopicAuthor(e.target.value)}
                      placeholder="e.g. Elena M."
                      className="w-full rounded-xl border border-[#112250]/20 bg-[#F7FBFE] px-3.5 py-2.5 text-sm text-[#112250] outline-none font-medium focus:bg-white focus:border-[#112250]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#112250] mb-1">Category</label>
                    <select
                      value={newTopicTag}
                      onChange={(e) => setNewTopicTag(e.target.value)}
                      className="w-full rounded-xl border border-[#112250]/20 bg-[#F7FBFE] px-3.5 py-2.5 text-sm text-[#112250] outline-none font-medium focus:bg-white focus:border-[#112250]"
                    >
                      <option value="Caregiver Tips">Caregiver Tips</option>
                      <option value="School & Advocacy">School & Advocacy</option>
                      <option value="Practical Guides">Practical Guides</option>
                      <option value="Diagnosis Journey">Diagnosis Journey</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatingTopic(false)}
                    className="flex-1 rounded-xl border border-[#112250]/20 bg-white px-4 py-3 text-sm font-semibold text-[#243B6B] hover:bg-[#EDF6FC] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#112250] px-4 py-3 text-sm font-semibold text-white hover:bg-[#243B6B] transition-colors cursor-pointer"
                  >
                    Post Topic
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= MODAL FOR VIEWING DISCUSSION THREAD ================= */}
      <AnimatePresence>
        {selectedDiscussion && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto">
            <motion.div
              variants={overlayBackdropVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={() => setSelectedDiscussion(null)}
              className="fixed inset-0 bg-[#112250]/65"
            />

            <motion.div
              variants={modalPanelVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="relative w-full max-w-lg rounded-2xl border border-[#112250]/15 bg-white p-6 sm:p-8 shadow-2xl z-10 my-auto"
            >
              <button
                onClick={() => setSelectedDiscussion(null)}
                className="absolute top-5 right-5 rounded-lg bg-[#EDF6FC] p-2 text-[#112250] hover:bg-[#D6EAF5] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              <p className="text-xs font-semibold text-[#3B507D]">
                {selectedDiscussion.tag}
              </p>

              <h3 className="font-heading font-bold text-xl text-[#112250] mt-1">
                {selectedDiscussion.topic}
              </h3>
              <p className="text-xs text-[#3B507D] font-medium mt-1">
                Started by {selectedDiscussion.author} · {selectedDiscussion.replies} community responses
              </p>

              <div className="mt-4 rounded-xl bg-[#F7FBFE] p-4 border border-[#112250]/10 text-sm text-[#112250] leading-relaxed">
                &ldquo;Our family found that having a clear daily checklist and staying in touch with other parents gave us the confidence to advocate effectively at each clinical visit.&rdquo;
              </div>

              <form onSubmit={handleAddReply} className="mt-6 space-y-3">
                <label className="block text-xs font-semibold text-[#112250]">Share Advice or Reply</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your encouraging reply..."
                    className="flex-1 rounded-xl border border-[#112250]/20 bg-[#F7FBFE] px-3.5 py-2.5 text-sm text-[#112250] outline-none font-medium focus:bg-white focus:border-[#112250]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#112250] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#243B6B] transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}