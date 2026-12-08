(()=>{
'use strict';
const form=document.querySelector('#login-form');
const username=form.elements.username;
const password=form.elements.password;
const error=document.querySelector('#login-error');
const card=document.querySelector('.login-card');
const loginStep=document.querySelector('#login-step');
const setupStep=document.querySelector('#setup-step');
const setupTitle=document.querySelector('#setup-title');
const setupForm=document.querySelector('#setup-form');
const setupError=document.querySelector('#setup-error');
const temporary=setupForm.elements.currentPassword;
const newPassword=setupForm.elements.newPassword;
const repeat=setupForm.elements.repeatPassword;
const submit=setupForm.querySelector('[type=submit]');
const rules=[...document.querySelectorAll('#password-rules [data-rule]')];
let demoTemporaryPassword='';

const toggles=[...document.querySelectorAll('.password-toggle')].map(button=>{
  const input=document.getElementById(button.getAttribute('aria-controls'));
  const label=button.getAttribute('aria-label').replace(/^Показать /,'');
  function setVisible(visible){
    input.type=visible?'text':'password';
    button.querySelector('img').src=visible?'assets/eye-slash.svg':'assets/eye.svg';
    button.title=(visible?'Скрыть ':'Показать ')+label;
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(visible));
  }
  button.addEventListener('click',()=>setVisible(input.type==='password'));
  return setVisible;
});

function updateRules(){
  const value=newPassword.value;
  const result={
    length:[...value].length>=8,
    digit:/\p{Nd}/u.test(value),
    special:/[\p{P}\p{S}]/u.test(value),
    uppercase:/\p{Lu}/u.test(value),
  };
  for(const item of rules){
    const met=result[item.dataset.rule];
    item.dataset.met=String(met);
    item.setAttribute('aria-label',item.textContent+(met?' — выполнено':' — не выполнено'));
  }
  return Object.values(result).every(Boolean);
}

function clearSetupError(){
  setupError.hidden=true;
  for(const input of [temporary,newPassword,repeat]){
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
  }
}

function showSetupError(message,input){
  setupError.textContent=message;
  setupError.hidden=false;
  if(input){
    input.setAttribute('aria-invalid','true');
    input.setAttribute('aria-errormessage',setupError.id);
    input.focus();
  }
}

function showStep(setup){
  for(const setVisible of toggles)setVisible(false);
  loginStep.hidden=setup;
  setupStep.hidden=!setup;
  card.setAttribute('aria-labelledby',setup?'setup-title':'login-title');
  document.title=setup?'Установка пароля — АУТ':'Вход в кабинет — АУТ';
  (setup?setupTitle:password).focus();
}

form.addEventListener('input',event=>{
  event.target.removeAttribute('aria-invalid');
  error.hidden=true;
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(loginStep.hidden)return;
  const missingLogin=!username.value.trim();
  const missingPassword=!password.value;
  username.setAttribute('aria-invalid',String(missingLogin));
  password.setAttribute('aria-invalid',String(missingPassword));
  if(missingLogin||missingPassword){
    error.textContent=missingLogin&&missingPassword?'Введите логин и пароль.':missingLogin?'Введите логин.':'Введите пароль.';
    error.hidden=false;
    (missingLogin?username:password).focus();
    return;
  }

  // The prototype treats every login as a first login with a temporary password.
  demoTemporaryPassword=password.value;
  password.value='';
  setupForm.elements.username.value=username.value.trim();
  updateRules();
  showStep(true);
});

setupForm.addEventListener('input',()=>{
  clearSetupError();
  updateRules();
});
setupForm.querySelector('.setup-back').addEventListener('click',()=>{
  demoTemporaryPassword='';
  setupForm.reset();
  clearSetupError();
  updateRules();
  showStep(false);
});
setupForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(setupStep.hidden||submit.disabled)return;
  clearSetupError();
  if(!temporary.value)return showSetupError('Введите временный пароль.',temporary);
  if(temporary.value!==demoTemporaryPassword)return showSetupError('Временный пароль не совпадает с тем, который вы ввели при входе.',temporary);
  if(!newPassword.value)return showSetupError('Введите новый пароль.',newPassword);
  if(!updateRules())return showSetupError('Новый пароль должен соответствовать всем требованиям.',newPassword);
  if(newPassword.value===temporary.value)return showSetupError('Новый пароль должен отличаться от временного.',newPassword);
  if(!repeat.value)return showSetupError('Повторите новый пароль.',repeat);
  if(repeat.value!==newPassword.value)return showSetupError('Пароли не совпадают.',repeat);

  // Only the demo session is persisted. Real password changes require the authentication API.
  try{sessionStorage.setItem('franchise-demo-user',username.value.trim().toLowerCase());sessionStorage.setItem('franchise-demo-session','1');sessionStorage.removeItem('franchise-demo-logged-out')}
  catch{return showSetupError('Разрешите хранение данных для этого сайта в настройках браузера и повторите попытку.')}
  demoTemporaryPassword='';
  setupForm.reset();
  submit.disabled=true;
  submit.textContent='Входим…';
  setupForm.setAttribute('aria-busy','true');
  const next=new URLSearchParams(location.search).get('next');
  const destination=/^#\/(home|schedule|employees|objects|jobs|chat)$/.test(next||'')?next:'#/home';
  location.replace('index.html'+destination);
});
})();
