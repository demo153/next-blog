import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-provider";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Comment } from "@/types";
interface CommentFormProps {
  postId: string
  onCommentAdded: (comment: Comment) => void
}
export default function CommentForm({postId,onCommentAdded}:CommentFormProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {user} = useAuth()
  const supabase = getSupabaseClient()
  const { toast } = useToast()

  const handleSubmit = async (e:React.FormEvent)=>{
    e.preventDefault()
    if(!user){
        toast({
            title: "请先登录",
            description: "请先登录",
            variant: "destructive",
        })
        return
    }
    if(!content.trim()){
        toast({
            title: "请输入评论内容",
            description: "请输入评论内容",
            variant: "destructive",
        })
        return
    }
    setIsSubmitting(true)

    try{
        const {data, error} = await supabase.from('comments').insert(
            [
                {post_id:postId
                    ,user_id:user.id
                    ,content:content.trim()
                }
            ]
        ).select(`*,user_profiles(id,username,display_name,avatar_url)`)
        .single()
        if(error){
            throw error
        }

        // 转换数据结构以匹配我们的类型
        const newComment:Comment = {
            ...data,
            user:data.user_profiles
        }

        toast({
            title: "评论已发布",
            description: "您的评论已成功发布",

        })
        setContent("")
        
        onCommentAdded(newComment)
    }catch(error){ 
        toast({
            title: "评论发布失败",
            description: "请检查您的网络连接",
            variant: "destructive",
        })
    }
    finally{
        setIsSubmitting(false)
    }
  }
  
  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Textarea
        placeholder={user ? "请输入您的评论" : "请先登录"}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="min-h-[100px]"
        disabled={!user || isSubmitting}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={!user || isSubmitting}>
            {isSubmitting ? "发布中..." : "发布评论"}
        </Button>
      </div>
    </form>
  );
}
