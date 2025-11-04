"use client";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Github } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";

export default function Login() {
  const [isGitHubLoading, setIsGitHubLoading] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signInWithGitHub } = useAuth();

  // 检查URL中是否有错误参数
  const error = searchParams.get("error");

  if (error) {
    toast({
      title: "登录失败",
      description: error,
      variant: "destructive",
    });
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { error } = await signIn(email, password);
      if (error) {
        toast({
          title: "登录失败",
          description: error.message,
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "登录成功",
        description: "欢迎回来",
      });
      router.push("/dashboard");
    } catch (err) {
      toast({
        title: "登录失败",
        description: "发生了未知错误，请稍后再试",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleGitHubLogin = async () => {
    setIsGitHubLoading(true);
    try {
      const { error } = await signInWithGitHub();
      if (error) {
        toast({
          title: "GitHub 登录失败",
          description: error.message,
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "GitHub 登录失败",
        description: "发生了未知错误，请稍后再试",
        variant: "destructive",
      });
    } finally {
      setIsGitHubLoading(false);
    }
  };
  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">登录</CardTitle>
          <CardDescription>登录您的账户以管理您的博客</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            variant={"outline"}
            className="w-full flex items-center justify-center gap-2"
            onClick={handleGitHubLogin}
            disabled={isGitHubLoading}
          >
            {isGitHubLoading ? (
              <div className="h-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
            ) : (
              <Github className="h-4 w-4" />
            )}
            使用 GitHub 登录（需要获取邮箱权限）
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                或使用邮箱登录
              </span>
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label form="email">电子邮件</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  disabled={isLoading}
                ></Input>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label form="password">密码</Label>
                  <Link
                    href={"/forgot-password"}
                    className="text-sm text-primary hover:underline"
                  >
                    忘记密码？
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                ></Input>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "正在登录..." : "登录"}
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <div className="text-center text-sm">
            还没有账户？{" "}
            <Link href={"/register"} className="text-primary hover:underline">
              注册
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
