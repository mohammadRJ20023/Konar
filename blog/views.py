from django.shortcuts import render , get_object_or_404, redirect
from .models import Category, Article
from django.core.paginator import Paginator
from comments.forms import CommentForm
from comments.models import Comment
from django.contrib.contenttypes.models import ContentType



def Article_List_View(request):
    
    category = Category.objects.all()
    article = Article.objects.all()
    popular_articles = Article.objects.order_by("-view_count")[:3]
    page_number = request.GET.get('page')
    paginator = Paginator(article, 7)
    page_obj = paginator.get_page(page_number)
    
    return render(request, "blog/blog_list.html", context={
        "categories":category, 
        "articles":page_obj,  
        "popular_articles":popular_articles,
        })

def Article_Detail_View(request, slug):
    
    article = get_object_or_404(Article, slug=slug)
    article.view_count += 1
    article.save(update_fields=["view_count"])
    popular_articles = Article.objects.order_by("-view_count")[:3]
    category = Category.objects.all()
    
    blog_type = ContentType.objects.get_for_model(Article)    
    
    if request.method == "POST":
        
        form = CommentForm(request.POST)
        parent_id = request.POST.get("parent")
        if form.is_valid():
            body = form.cleaned_data.get("body")
            comments = Comment.objects.create(
                user = request.user,
                content_type = blog_type,
                object_id = article.id,
                parent_id = parent_id or None,
                body=body
                )
            return redirect("blog:detail", slug=article.slug) 
        
    form = CommentForm()
    comments =  Comment.objects.filter(
            content_type = blog_type,
            object_id = article.id,
            parent__isnull = True
        ).order_by('-created_at')
    
    recent_articles = Article.objects.order_by('-created_at')[:3]
    
    return render(request, 'blog/blog_detail.html', context={
        'article':article,
        "categories":category,
        "popular_articles":popular_articles,
        "form":form,
        "comments":comments,
        "recent_articles":recent_articles
        })
    