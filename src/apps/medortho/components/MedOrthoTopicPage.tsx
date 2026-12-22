import { postsForTopic } from "../data/topicIndex.js";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, ArrowRight, FileText } from "lucide-react";

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}

interface MedOrthoTopicPageProps {
  topicType: "anatomy" | "pathologies";
  topicName: string;
  onContentStatus?: (topic: string, hasContent: boolean) => void;
}

const TOPIC_TITLES: Record<string, string> = {
  bones: "Osteology (Bones) Study Guides",
  joints: "Arthrology (Joints) Study Guides",
  muscles: "Myology (Muscles) Clinical Notes",
  ligaments: "Syndesmology (Ligaments) Reference",
  fractures: "Fractures & Dislocations Guide",
  inflammation: "Inflammatory Joint Conditions",
  "chronic-conditions": "Chronic Orthopedic Pathologies",
};

const TOPIC_DESCRIPTIONS: Record<string, string> = {
  bones:
    "Detailed anatomical notes on human skeletal structure, bony landmarks, ossification, and blood supply for orthopedic reference.",
  joints:
    "Comprehensive clinical guides covering joint types, biomechanics, range of motion limits, and articular structures.",
  muscles:
    "Explanations of muscle groups, origins, insertions, nerve innervations, and testing procedures for orthopedic evaluation.",
  ligaments:
    "In-depth clinical reviews of ligamentous structures, attachments, biomechanical functions, and stability parameters.",
  fractures:
    "Classification, mechanism of injury, clinical features, and management guidelines for orthopedic fractures and joint dislocations.",
  inflammation:
    "Clinical insights on osteomyelitis, septic arthritis, rheumatoid arthritis, bursitis, and tendinitis.",
  "chronic-conditions":
    "Diagnostic and treatment strategies for chronic conditions like osteoarthritis, osteoporosis, avascular necrosis (AVN), and spinal stenosis.",
};

const MedOrthoTopicPage: React.FC<MedOrthoTopicPageProps> = ({
  topicType,
  topicName,
  onContentStatus,
}) => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const cleanTopicName = topicName.toLowerCase().replace(/\/$/, "");
  const title =
    TOPIC_TITLES[cleanTopicName] ||
    `${cleanTopicName.charAt(0).toUpperCase() + cleanTopicName.slice(1)} Articles`;
  const description =
    TOPIC_DESCRIPTIONS[cleanTopicName] ||
    `Browse articles and revision resources on ${cleanTopicName} for orthopedic education.`;

  useEffect(() => {
    const fetchTopicPosts = async () => {
      setLoading(true);
      try {
        onContentStatus?.(cleanTopicName, false);

        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .eq("published", true)
          .eq("category", "MedOrtho");

        if (error) throw error;

        if (data) {
          interface RawBlogRow {
            slug: string;
            title: string;
            excerpt?: string | null;
            category: string;
            created_at?: string | null;
            read_time?: string | null;
            image_url?: string | null;
          }
          const filtered = (postsForTopic(data, cleanTopicName) as RawBlogRow[]).map((p) => ({
            id: p.slug,
            title: p.title,
            excerpt: p.excerpt || "",
            category: p.category,
            date: p.created_at?.split("T")[0] || "",
            readTime: p.read_time || "5 min read",
            image:
              p.image_url ||
              "https://images.unsplash.com/photo-1559757175-9e351c9a1301?w=800&q=80",
          }));

          setPosts(filtered);
          onContentStatus?.(cleanTopicName, filtered.length > 0);
        }
      } catch (err) {
        console.error("Error fetching topic posts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopicPosts();
  }, [cleanTopicName, onContentStatus]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24" role="status">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#DCE7F2] border-t-[#126B9A]" />
        <p className="mt-4 text-sm font-semibold text-[#52677C] dark:text-[#9EB5CA]">
          Fetching topic resources…
        </p>
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-3">
          <Badge
            variant="secondary"
            className="capitalize border border-[#DCE7F2] bg-[#EAF4F9] text-[#126B9A] font-bold px-3 py-1 rounded-full dark:border-[#213750] dark:bg-[#122031] dark:text-[#38BDF8]"
          >
            {topicType}
          </Badge>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-[#162D43] dark:text-white leading-tight">
          {title}
        </h1>
        <p className="text-[#52677C] dark:text-[#9EB5CA] text-base md:text-lg max-w-3xl leading-relaxed">
          {description}
        </p>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-16">
          {posts.map((post, index) => (
            <Link
              key={post.id}
              to={`/blog/${post.id}`}
              className="group flex flex-col bg-white dark:bg-[#122031] border border-[#DCE7F2] dark:border-[#213750] rounded-3xl overflow-hidden shadow-xs hover:shadow-lg hover:border-[#126B9A] transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden bg-[#F4F8FC] dark:bg-[#0B1420]">
                <img
                  src={post.image}
                  alt={post.title}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://images.unsplash.com/photo-1559757175-9e351c9a1301?w=800&q=80";
                  }}
                />
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-4 text-xs text-[#52677C] dark:text-[#9EB5CA] mb-3 font-medium">
                  {post.date && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {post.date}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {post.readTime}
                  </span>
                </div>
                <h2 className="font-extrabold text-xl text-[#162D43] dark:text-white mb-2 leading-snug group-hover:text-[#126B9A] dark:group-hover:text-[#38BDF8] transition-colors">
                  {post.title}
                </h2>
                <p className="text-[#52677C] dark:text-[#9EB5CA] text-sm leading-relaxed mb-6 line-clamp-3">
                  {post.excerpt}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-[#126B9A] dark:text-[#38BDF8]">
                  Read Study Guide <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-[#122031] border border-dashed border-[#DCE7F2] dark:border-[#213750] rounded-3xl p-6">
          <FileText className="w-10 h-10 text-[#126B9A]/40 mx-auto mb-4" />
          <h2 className="text-xl font-extrabold text-[#162D43] dark:text-white mb-2">
            No guides published for this topic yet
          </h2>
          <p className="text-[#52677C] dark:text-[#9EB5CA] max-w-sm mx-auto text-sm">
            We are preparing clinical guides for {cleanTopicName}. Meanwhile, explore our Special Tests clinical library or 3D Anatomy Atlas.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/medortho/special-tests"
              className="inline-flex min-h-[40px] items-center px-6 py-2 bg-[#126B9A] text-white text-xs font-bold rounded-full transition-all hover:bg-[#1B3A5C]"
            >
              Browse Special Tests
            </Link>
            <Link
              to="/medanat"
              className="inline-flex min-h-[40px] items-center px-6 py-2 border border-[#DCE7F2] dark:border-[#213750] bg-[#F4F8FC] dark:bg-[#172A40] text-[#162D43] dark:text-white text-xs font-bold rounded-full transition-all hover:border-[#126B9A]"
            >
              Open 3D Anatomy
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedOrthoTopicPage;
