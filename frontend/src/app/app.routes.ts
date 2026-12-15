import { Routes } from '@angular/router';
import { authGuard, gestaoGuard } from './core/guards/auth.guard';
import { HomeComponent } from './pages/home/home.component';
import { CatalogoComponent } from './pages/catalogo/catalogo.component';
import { LoginComponent } from './pages/auth/login.component';
import { RegisterComponent } from './pages/auth/register.component';
import { SolicitarComponent } from './pages/solicitar/solicitar.component';
import { MinhasSolicitacoesComponent } from './pages/minhas-solicitacoes/minhas-solicitacoes.component';
import { AdminComponent } from './pages/admin/admin.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalogo', component: CatalogoComponent },
  { path: 'login', component: LoginComponent },
  { path: 'cadastro', component: RegisterComponent },
  { path: 'solicitar', component: SolicitarComponent, canActivate: [authGuard] },
  { path: 'minhas-solicitacoes', component: MinhasSolicitacoesComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [gestaoGuard] },
  { path: '**', redirectTo: '' }
];
