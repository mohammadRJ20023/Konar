import re
from django import forms
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from .models import Profile
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator


password_validator = RegexValidator(
    regex=r'^(?!.*@)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d!$%*?&#]{8,}$',
    message="رمز عبور باید حداقل ۸ کاراکتر و شامل حرف بزرگ، حرف کوچک و عدد باشد و نباید شامل @ باشد.",
    code="invalid_password"
)


class LoginForm(forms.Form):

    login = forms.CharField(
        label="ایمیل یا نام کاربری",
        max_length=300,
        required=True,
        widget=forms.TextInput(attrs={
            "class":"w-full px-4 py-3 rounded-xl bg-obsidian border border-white/[0.08] text-sm text-white",
            "placeholder": "example@email.com",
            "type": "text"
        })
    )

    password = forms.CharField(
        label="رمز عبور",
        required=True,
        widget=forms.PasswordInput(attrs={
            "class": "w-full px-4 py-3 rounded-xl bg-obsidian border border-white/[0.08] text-sm text-white",
            "placeholder": "••••••••",
            "type": "password"
        })
    )
    remember_me = forms.BooleanField(
        label="مرا به‌خاطر بسپار",
        required=False,
        widget=forms.CheckboxInput(attrs={
            "class": "checkbox-row"
        })
    )

    def clean(self):

        cleaned_data = super().clean()

        login = cleaned_data.get("login")
        password = cleaned_data.get("password")

        if not login or not password:
              raise ValidationError("پسورد یا نام کاربری وارد نشده است", code="empty_fileds")

        login = login.strip()

        if "@" in login:
            try:
                user_obj = User.objects.get(email__iexact=login)
                username = user_obj.username

            except User.DoesNotExist:
                raise ValidationError("ایمیل یا نام کاربری اشتباه است", code="invalid_user")

            except User.MultipleObjectsReturned:
                raise ValidationError("برای این ایمیل چند حساب کاربری وجود دارد.", code="multiple_user")

        else:
            username = login

        user = authenticate(username=username, password=password)

        if user is None:
            raise ValidationError("ایمیل یا نام کاربری اشتباه است", code="wrong_info")

        self.user = user

        return cleaned_data


class RegisterForm(forms.Form):

    username = forms.CharField(
        max_length=200,
        label="نام کاربری",
        required=True,
        widget=forms.TextInput(attrs={
            "class": "w-full px-4 py-3 rounded-xl bg-obsidian border border-white/[0.08] text-sm text-white",
            "placeholder": "نام کاربری شما"
        })
    )
    email = forms.EmailField(
        required=True,
        label="ایمیل",
        widget=forms.EmailInput(attrs={
            "class": "w-full px-4 py-3 rounded-xl bg-obsidian border border-white/[0.08] text-sm text-white",
            "placeholder": "example@email.com"
        })
    )
    password = forms.CharField(
        required=True,
        label="رمز عبور",
        widget=forms.PasswordInput(attrs={
            "class": "w-full px-4 py-3 rounded-xl bg-obsidian border border-white/[0.08] text-sm text-white",
            "placeholder": "حداقل ۸ کاراکتر"
        }),
        validators=[password_validator]
    )
    password1 = forms.CharField(
        required=True,
        label="تکرار رمز عبور",
        widget=forms.PasswordInput(attrs={
            "class": "w-full px-4 py-3 rounded-xl bg-obsidian border border-white/[0.08] text-sm text-white",
            "placeholder": "حداقل ۸ کاراکتر"
        })
    )

    def clean_username(self):

        username = self.cleaned_data.get("username")

        if User.objects.filter(username=username).exists():
            raise ValidationError("این نام کاربری قبلا ثبت شده است", code="username_exist")

        return username

    def clean_email(self):

        email = self.cleaned_data.get("email")
        if User.objects.filter(email=email).exists():
            raise ValidationError("ایمیل متعلق به اکانت دیگری است", code="email_exist")

        return email

    def clean(self):

        cleaned_data = super().clean()

        password1 = cleaned_data.get("password")
        password2 = cleaned_data.get("password1")

        if password1 and password2 and password1 != password2:
            self.add_error("password1", ValidationError("رمز عبور و تکرار آن یکسان نیست", code="not_same_pass"))

        return cleaned_data
    

class UserDashboardForm(forms.ModelForm):
    
    class Meta:
        model = User
        fields = ('first_name', 'email',)
        
        widgets = {
            'first_name': forms.TextInput(attrs={
                'class': "w-full px-4 py-3 rounded-xl "
                "bg-[#0d0b18] border border-white/10 "
                "text-white text-sm "
                "placeholder:text-zinc-500 "
                "focus:border-violet-500 "
                "focus:outline-none transition",
                'placeholder': 'نام و نام خانوادگی'
            }),

            'email': forms.EmailInput(attrs={
                'class': "w-full px-4 py-3 rounded-xl "
                "bg-[#0d0b18] border border-white/10 "
                "text-white text-sm "
                "placeholder:text-zinc-500 "
                "focus:border-violet-500 "
                "focus:outline-none transition",
                                
                'placeholder': 'ایمیل'
            }),
        }

class ProfileDashboardForm(forms.ModelForm):

    class Meta:
        model = Profile
        fields = ('avatar', 'phone_number')

        widgets = {
            'avatar': forms.FileInput(attrs={
                'accept': 'image/*',
                'class': 'avatar-input',
                'id': 'avatar-upload',
            }),

            'phone_number': forms.TextInput(attrs={
                'class': "w-full px-4 py-3 rounded-xl "
                "bg-[#0d0b18] border border-white/10 "
                "text-white text-sm "
                "placeholder:text-zinc-500 "
                "focus:border-violet-500 "
                "focus:outline-none transition",
                'placeholder': 'شماره تلفن'
            }),
        }