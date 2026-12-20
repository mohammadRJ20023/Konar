from django.shortcuts import render, redirect
from django.contrib.auth import login, logout
from django.contrib.auth.models import User
from .models import Profile
from .forms import LoginForm, RegisterForm, UserDashboardForm, ProfileDashboardForm
from datetime import timedelta





def LoginView(request):
    
    if request.user.is_authenticated:
        return redirect("core:home")
    
    if request.method == "POST":
    
        form = LoginForm(request.POST)
        
        if form.is_valid():
            
            user = form.user
            login(request, user)
            
            if form.cleaned_data["remember_me"]:
                request.session.set_expiry(int(timedelta(days=30).total_seconds()))
                
            else:
                request.session.set_expiry(0)

            if user.is_staff:
                return redirect("/admin/")

            
            return redirect("core:home")
    else :
        form = LoginForm()
    register_form = RegisterForm()
    return render(request, "accounts/login.html", {"form":form, "register_form":register_form, "active_tab":"signin"})

def LogoutView(request):
    logout(request)
    return redirect("core:home")
    
    
def RegisterView(request):
    
    
    if request.method == "POST":
        
        register_form = RegisterForm(request.POST)
        
        if register_form.is_valid():
            
            username = form.cleaned_data.get("username")
            email = form.cleaned_data.get("email")
            password = form.cleaned_data.get("password")
            
            user=User.objects.create_user(username=username, email=email, password=password)
            login (request, user)
            return redirect("core:home")
    else:
        
        register_form = RegisterForm()
        
    form = LoginForm()
        
    return render(request, "accounts/login.html", {"register_form":register_form, "form":form, "active_tab":"signup"})



def UserDashboard(request):

    user = request.user
    profile, created = Profile.objects.get_or_create(
    user=user,
    defaults={
        'bio': '',
        'phone_number': ''
    }
)

    if request.method == "POST":

        user_form = UserDashboardForm(
            data=request.POST,
            instance=user
        )

        profile_form = ProfileDashboardForm(
            data=request.POST,
            files=request.FILES,
            instance=profile
        )

        if user_form.is_valid() and profile_form.is_valid():
            user_form.save()
            profile_form.save()

            return redirect('accounts:user_dashboard')

    else:
        user_form = UserDashboardForm(instance=user)
        profile_form = ProfileDashboardForm(instance=profile)

    context = {
        'user': user,
        'user_form': user_form,
        'profile_form': profile_form,
    }

    return render(request, "accounts/user_dashboard.html", context)