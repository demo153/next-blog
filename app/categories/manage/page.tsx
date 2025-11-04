"use client";
import { useAuth } from "@/components/auth-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getSupabaseClient } from "@/lib/supabase/client";
import { Category } from "@/types";
import { Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";

export default function ManageCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const supabase = getSupabaseClient();

  useEffect(() => {
    
    
    if (!loading&&!user) {
      router.push("/login");
      return;
    }
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .order("name", { ascending: true });
        if (error) {
          throw error;
        }
        setCategories(data as Category[]);
      } catch (error: any) {
        toast({
          title: "获取分类列表失败",
          description: error.message,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, [user, router, toast]);

  const handleDialogOpen = (open: boolean) => {
    setIsDialogOpen(open);
    if(!open){
        setEditingCategory(null)
        setName("");
        setDescription("");
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({
        title: "请输入分类名称",
        description: "请输入分类名称",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const slug = name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "")
        .replace(/--+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
console.log(name,slug);

      if (editingCategory) {
        const { data, error } = await supabase
          .from("categories")
          .update({
            name,
            description,
            slug,
          })
          .eq("id", editingCategory.id)
          .select();
        if (error) {
          throw error;
        }
        setCategories(
          categories.map((cate:Category) =>
            cate.id === editingCategory.id
              ? { ...cate, name, description, slug }
              : cate
          )
        );
        toast({
          title: "更新分类成功",
          description: "更新分类成功",
        });
      }else{
        const { data, error } = await supabase
          .from("categories")
          .insert([
            {
              name,
              description,
              slug,
            },
          ])
          .select();
        if (error) {
          throw error;
        }
        console.log(data,999);
        
        setCategories([...categories, data[0] as Category]);
        toast({
          title: "创建分类成功",
          description: "新分类已成功创建",
        })
      }
    //   重置表单
    setName("");
    setDescription("");
    setEditingCategory(null);
    setIsDialogOpen(false);
    } catch (error: any) {
        toast({
        title: editingCategory ? "更新分类失败" : "创建分类失败",
        description: error.message || "发生了未知错误，请稍后再试",
        variant: "destructive",
      })
    }finally{
        setIsSubmitting(false)
    }
  };
  const handleDelete = async (categoryId: string) => {
    try{
        const {error} = await supabase.from("categories").delete().eq("id",categoryId) 
        if(error){
            throw error
        }

        setCategories(categories.filter((cate) => cate.id !== categoryId));
        toast({
          title: "删除分类成功",
          description: "分类已成功删除",
        })
    }catch(error:any){ 
        toast({
          title: "删除分类失败",
          description: error.message || "发生了未知错误，请稍后再试",
          variant: "destructive",
        })
    }
  };
  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || "");
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p>加载中...</p>
        </div>
      </div>
    )
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">管理分类</h1>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogOpen}>
          <DialogTrigger asChild>
            <Button>创建新分类</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? "编辑分类" : "创建新分类"}
              </DialogTitle>
              <DialogDescription>
                {editingCategory ? "修改分类信息" : "填写一下信息创建新的分类"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">分类名称</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="请输入分类名称"
                    required
                    disabled={isSubmitting}
                  ></Input>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">分类名称</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="输入分类描述"
                    required
                    rows={3}
                    disabled={isSubmitting}
                  ></Textarea>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? "保存中。。。"
                    : editingCategory
                    ? "更新分类"
                    : "创建分类"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardHeader>
            <CardTitle>分类列表</CardTitle>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">暂无分类</p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  创建第一个分类
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between p-4 border rounded-md"
                  >
                    <div>
                      <h3 className="font-medium">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-muted-foreground">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleEdit(category)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>确认删除</AlertDialogTitle>
                            <AlertDialogDescription>
                              您确定要删除分类 "{category.name}"
                              吗？此操作无法撤销，并且会影响所有使用此分类的文章。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(category.id)}
                              className="bg-red-500 hover:bg-red-600"
                            >
                              删除
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </CardHeader>
      </Card>
    </div>
  );
}
