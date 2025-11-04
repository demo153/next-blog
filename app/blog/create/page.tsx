"use client";
import { useAuth } from "@/components/auth-provider";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getSupabaseClient } from "@/lib/supabase/client";
import { Category } from "@/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
type visibilityType = "private" | "public";
export default function CreateBlogPost() {
  const [title, setTitle] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [excerpt, setExcerpt] = React.useState("");
  const [content, setContent] = React.useState("");
  const [loadingCategories, setLoadingCategories] = React.useState(false);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(
    []
  );
  const [published, setPublished] = React.useState(false);
  const [visibility, setVisibility] = React.useState<visibilityType>('private');
  const {user} = useAuth()
  const {toast} = useToast()
  const router = useRouter()
  const suapbase = getSupabaseClient()

  useEffect(()=>{
    const fetchCategories = async ()=>{
      try{
        const {data,error} = await suapbase.from('categories').select('*').order('name', { ascending: true })
        if(error){
          throw error;
        }
        setCategories(data as Category[]);
      }catch(err:any){
        toast({
          title: "获取分类失败",
          description: err.message,
          variant: "destructive",
        })
      }
      finally{
        setLoadingCategories(false)
      }
    }
    fetchCategories()
  },[toast])
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategories((pre)=>{
      if(pre.includes(categoryId)){
        return pre.filter(id=>id!==categoryId);
      }else{
        return [...pre, categoryId];
      }
    })
  };
  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    console.log('user',user);
    if(!user){
      toast({
        title: "未登录",
        description: "请先登录后再创建文章",
        variant: "destructive",
      })
      router.push('/login')
      return 
    }

    if(title.trim() === "" || content.trim() === ""){
      toast({
        title: "表单不完整",
        description: "标题和内容不能为空",
        variant: "destructive",
      })
      return 
    }
    setIsLoading(true);
    try{
      if(!user.id){
        throw new Error("用户信息有误，请重新登录");
      }
      const slug = title.toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^\w-]+/g, "")
          .replace(/--+/g, "-")
          .replace(/^-+/, "")
          .replace(/-+$/, "") +
        "-" +Date.now().toString().slice(-6)
        const {data,error} = await suapbase.from('posts').insert([{
          title,
          content,
          slug,
          excerpt,
          published,
          author_id: user.id,
          is_public: visibility === 'public'
        }])
        .select()
        if(error){
          throw error;
        }
        const postId = data[0].id
        // 如果选择了分类，创建文章与分类的关联
        if(selectedCategories.length >0){
          const categoryRelations = selectedCategories.map((categoryId)=>({
            post_id:postId,
            category_id:categoryId
          }))
          const {error:relationError} = await suapbase.from('post_categories').insert(categoryRelations)
          if(relationError){
            throw relationError;
          }
        }
        toast({
          title: "文章创建成功",
          description: published ? "您的文章已发布" : "您的文章已保存为草稿",
        })

        // 重定向到新创建的文章页面或仪表盘
        if(published){
          router.push(`/blog/${data[0].slug}`);
        }else{
          router.push('/dashboard');
        }
    }catch(err:any){
      toast({
        title: "创建失败",
        description: err.message || "发生了未知错误，请稍后再试",
        variant: "destructive",
      })
    }
    finally{
      setIsLoading(false);
    }
    
  };
  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>创建新文章</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input
                id="title"
                value={title}
                placeholder="输入文章标题"
                required
                disabled={isLoading}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="excerpt">摘要（可选）</Label>
              <Textarea
                id="excerpt"
                value={excerpt}
                placeholder="输入文章摘要"
                disabled={isLoading}
                rows={3}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">内容</Label>
              <RichTextEditor
                onChange={setContent}
                content={content}
                placeholder="开始编写文章内容"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label>分类</Label>
              {loadingCategories ? (
                <p className="text-sm text-muted-foreground">
                  加载分类中。。。。
                </p>
              ) : categories.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <div
                      className="flex items-center space-x-2"
                      key={category.id}
                    >
                      <Checkbox
                        id={"category-" + category.id}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={() =>
                          handleCategoryChange(category.id)
                        }
                        disabled={isLoading}
                      />
                      <Label
                        htmlFor={"category-" + category.id}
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
                disabled={isLoading}
              />
              <Label htmlFor="published">立即发布</Label>
            </div>

            <div className="space-y-2">
                <Label >可见性</Label>
                <RadioGroup value={visibility} onValueChange={(value:visibilityType) => setVisibility(value)}>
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
            <CardFooter className="flex justify-between">
              <Link href={'/'}>
              <Button variant={'outline'} disabled={isLoading}>取消</Button>
              </Link>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "保存..." : published? "发布文章" : "保存为草稿"}
              </Button>
            </CardFooter>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
