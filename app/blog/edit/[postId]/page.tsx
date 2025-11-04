"use client";
import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RichTextEditor } from "@/components/rich-text-editor";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Category, Post } from "@/types";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { notFound, useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";
type visibilityType = "private" | "public";
export default function EditBlogPost({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [excerpt, setExcerpt] = React.useState("");
  const [content, setContent] = React.useState("");
  const [published, setPublished] = React.useState(false);
  const [visibility, setVisibility] = React.useState<visibilityType>("private");
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(
    []
  );
  const [post, setPost] = React.useState<Post | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const { user, loading } = useAuth();
  const router = useRouter();
  const supabase = getSupabaseClient();
  const { postId } = React.use(params);
  const { toast } = useToast();

  React.useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    const fetchPost = async () => {
      try {
        // 获取文章
        const { data: postData, error: postError } = await supabase
          .from("posts")
          .select("*")
          .eq("id", postId)
          .single();
        if (postError) {
          throw postError;
        }
        if (postData.author_id !== user!.id) {
          toast({
            title: "无权限",
            description: "您没有权限编辑此文章",
            variant: "destructive",
          });
          router.push("/dashboard");
          return;
        }
        setPost(postData as Post);
        setTitle(postData.title);
        setExcerpt(postData.excerpt);
        setContent(postData.content);
        setPublished(postData.published);
        setVisibility(postData.visibility as visibilityType);

        // 获取分类
        const { data: categoriesData, error: categoriesError } = await supabase
          .from("categories")
          .select("*")
          .order("name", { ascending: true });
        if (categoriesError) {
          throw categoriesError;
        }
        setCategories(categoriesData as Category[]);

        // 获取文章分类
        const { data: postCategoriesData, error: postCategoriesError } =
          await supabase
            .from("post_categories")
            .select("category_id")
            .eq("post_id", postId);
        if (postCategoriesError) {
          throw postCategoriesError;
        }
        setSelectedCategories(
          postCategoriesData.map((item) => item.category_id)
        );

      } catch (error: any) {
        toast({
          title: "获取文章失败",
          description: error.message || "发生了未知错误，请稍后再试",
          variant: "destructive",
        });
        router.push("/dashboard");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
    
  }, [postId, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {};
  const handleCategoryChange = (categoryId: string) => {};
  console.log(1);
  
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p>加载中...</p>
        </div>
      </div>
    )
  }
  console.log(2);
  if (!post) {
      return notFound()
    }
  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>编辑文章</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="输入文章标题"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">摘要 (可选)</Label>
              <Textarea
                id="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="输入文章摘要..."
                rows={3}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">内容</Label>
              <RichTextEditor
                content={content}
                onChange={setContent}
                placeholder="开始编写文章内容..."
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label>分类</Label>
              {categories.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`category-${category.id}`}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={() =>
                          handleCategoryChange(category.id)
                        }
                        disabled={isSubmitting}
                      />
                      <Label
                        htmlFor={`category-${category.id}`}
                        className="cursor-pointer"
                      >
                        {category.name}
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">暂无分类</p>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="published"
                checked={published}
                onCheckedChange={(checked) => setPublished(checked as boolean)}
                disabled={isSubmitting}
              />
              <Label htmlFor="published">发布</Label>
            </div>

            <div className="space-y-2">
              <Label>可见性</Label>
              <RadioGroup
                value={visibility}
                onValueChange={(value) =>
                  setVisibility(value as "private" | "public")
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="private" id="private" />
                  <Label htmlFor="private">私有 - 仅登录用户可见</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="public" id="public" />
                  <Label htmlFor="public">公开 - 所有人可见</Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Link href="/dashboard">
              <Button variant="outline" disabled={isSubmitting}>
                取消
              </Button>
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "保存中..." : "保存更改"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
