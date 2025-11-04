import React from "react";
import { Card, CardFooter, CardHeader } from "./ui/card";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Post } from "@/types";
import { Button } from "./ui/button";

interface BlogPostCardProps {
  post: Post;
}

export default function BlogPostCard({ post }: BlogPostCardProps) {
  const author =
    post.author?.display_name || post.author?.username || "未知作者";
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div className="text-sm text-muted-foreground mb-1">
          {formatDate(new Date().getTime())}
        </div>
        <Link href={"/blog/" + post.slug} className="hover:underline">
          <h3 className="text-xl font-bold">{post.title}</h3>
        </Link>
      </CardHeader>
      <CardHeader className="flex-grow">
        <p className="text-muted-foreground">
          {post.excerpt || post.content.substring(0, 150) + "..."}
        </p>
      </CardHeader>
      <CardFooter>
        <Link href={`/blog/${post.slug}`} className="w-full">
          <Button variant={"outline"} className="w-full">
            阅读全文
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
