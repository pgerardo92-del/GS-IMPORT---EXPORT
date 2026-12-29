import React, { useState, useEffect, useRef } from 'react';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://kywnmjiweynyobkfvsex.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_3KVBLDNlHZOekrCnmDz3Cg_9P7pWgRG';
const SUPER_ADMIN_EMAIL = 'pgerardo92@gmail.com';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function MultiSelectFilterDropdown({
  label,
  emptyText,
  options,
  selectedValues,
  onChange,
  isOpen,
  onToggleOpen
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onToggleOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onToggleOpen]);

  const toggleOption = (val) => {
    const strVal = String(val);
    if (selectedValues.includes(strVal)) {
      onChange(selectedValues.filter(v => v !== strVal));
    } else {
      onChange([...selectedValues, strVal]);
    }
  };

  const resumenTexto =
    selectedValues.length === 0
      ? emptyText
      : selectedValues.length <= 2
      ? `${selectedValues.join(', ')} (${selectedValues.length})`
      : `${selectedValues.length} ${label.toLowerCase()} seleccionadas`;

  return (
    <div ref={containerRef} style={{ position: 'relative', minWidth: 0 }}>
      <button
        type="button"
        onClick={() => onToggleOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '8px 10px',
          borderRadius: 6,
          border: selectedValues.length > 0 ? '1px solid #3b82f6' : '1px solid #475569',
          background: '#0f172a',
          color: selectedValues.length > 0 ? '#fff' : '#94a3b8',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          fontSize: 13,
          textAlign: 'left',
          boxSizing: 'border-box'
        }}
      >
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {resumenTexto}
        </span>
        <span style={{ fontSize: 10, flexShrink: 0, color: '#cbd5e1' }}>
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            minWidth: 190,
            maxHeight: 230,
            overflowY: 'auto',
            background: '#0f172a',
            border: '1px solid #475569',
            borderRadius: 8,
            padding: 6,
            zIndex: 60,
            boxShadow: '0 10px 25px rgba(0,0,0,0.45)'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '4px 6px 6px',
              borderBottom: '1px solid #1e293b',
              marginBottom: 4,
              fontSize: 11,
              color: '#94a3b8'
            }}
          >
            <span>{label}</span>
            {selectedValues.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#60a5fa',
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: 0
                }}
              >
                Limpiar
              </button>
            )}
          </div>

          {options.length === 0 ? (
            <div style={{ padding: 8, fontSize: 12, color: '#64748b', textAlign: 'center' }}>
              Sin opciones disponibles
            </div>
          ) : (
            options.map(opt => {
              const strOpt = String(opt);
              const checked = selectedValues.includes(strOpt);
              return (
                <label
                  key={strOpt}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: 13,
                    color: checked ? '#fff' : '#e2e8f0',
                    background: checked ? '#1d4ed8' : 'transparent',
                    userSelect: 'none'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOption(strOpt)}
                    style={{ width: 15, height: 15, cursor: 'pointer', accentColor: '#2563eb' }}
                  />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {strOpt}
                  </span>
                </label>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [updatingRoleUserId, setUpdatingRoleUserId] = useState(null);

  const [reassignDrafts, setReassignDrafts] = useState({});
  const [reassigningResId, setReassigningResId] = useState(null);

  const [loginLogs, setLoginLogs] = useState([]);
  const [expandirHistorialLogin, setExpandirHistorialLogin] = useState(false);
  const [expandirRolesEquipo, setExpandirRolesEquipo] = useState(false);
  const [filtroLogUsuario, setFiltroLogUsuario] = useState('');
  const [filtroLogTexto, setFiltroLogTexto] = useState('');
  const [errorLogsMsg, setErrorLogsMsg] = useState('');
  const ultimoLoginRegistradoRef = useRef({ userId: null, timestamp: 0 });

  const [historialPrecios, setHistorialPrecios] = useState([]);

  const [vistaActual, setVistaActual] = useState('todos');
  const [orden, setOrden] = useState('recientes');
  const [selectedVehicleIds, setSelectedVehicleIds] = useState([]);

  const [newCar, setNewCar] = useState({ ref_no: '', vin_chasis: '', marca: 'Toyota', modelo: '', anio: 2020, color: '', precio: '', imagen_url: '' });
  const [editingCar, setEditingCar] = useState(null);
  const [extendingResId, setExtendingResId] = useState(null);
  const [nuevaFechaExt, setNuevaFechaExt] = useState('');

  // Estados para levantar / reactivar reservas caídas
  const [liftingCar, setLiftingCar] = useState(null);
  const [liftClienteNombre, setLiftClienteNombre] = useState('');
  const [liftClienteDoc, setLiftClienteDoc] = useState('');
  const [liftVendedorId, setLiftVendedorId] = useState('');
  const [liftFechaLimite, setLiftFechaLimite] = useState('');

  const [showMasiveExtendModal, setShowMasiveExtendModal] = useState(false);
  const [masiveFechaExt, setMasiveFechaExt] = useState('');

  const [showMasiveReserveModal, setShowMasiveReserveModal] = useState(false);
  const [masiveClienteNombre, setMasiveClienteNombre] = useState('');
  const [masiveClienteDoc, setMasiveClienteDoc] = useState('');
  const [masiveHorasReserva, setMasiveHorasReserva] = useState(48);

  const [filters, setFilters] = useState({
    marcas: [],
    modelos: [],
    anios: [],
    chasis: '',
    refNo: '',
    vendedorId: ''
  });

  const [openDropdown, setOpenDropdown] = useState(null);

  const [selectedCar, setSelectedCar] = useState(null);
  const [selectedCarDetail, setSelectedCarDetail] = useState(null);
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteDoc, setClienteDoc] = useState('');
  const [horasReserva, setHorasReserva] = useState(48);

  const [selectedReservation, setSelectedReservation] = useState(null);
  const [monto, setMonto] = useState('');
  const [banco, setBanco] = useState('');
  const [nroComprobante, setNroComprobante] = useState('');
  const [archivo, setArchivo] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [currentTime, setCurrentTime] = useState(new Date());

  const esSuperAdminGerardo =
    (session?.user?.email && session.user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) ||
    (profile?.email && profile.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase());

  const opcionesMarca = Array.from(
    new Set(vehicles.map(v => (v.marca || '').trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const opcionesModelo = Array.from(
    new Set(
      vehicles
        .filter(v => {
          if (filters.marcas.length === 0) return true;
          const m = (v.marca || '').trim().toLowerCase();
          return filters.marcas.some(sel => sel.toLowerCase() === m);
        })
        .map(v => (v.modelo || '').trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  const opcionesAnio = Array.from(
    new Set(
      vehicles
        .map(v => v.anio)
        .filter(a => a !== null && a !== undefined && String(a).trim() !== '')
        .map(a => String(a).trim())
    )
  ).sort((a, b) => Number(b) - Number(a));

  async function sincronizarConGoogleSheets(refNo, estado, clienteNombre, vendedorNombre) {
    if (!refNo) return;
    const URL_GOOGLE_SHEETS = "PEGÁ_AQUÍ_LA_URL_DE_TU_APLICACION_WEB_DE_APPS_SCRIPT";
    if (URL_GOOGLE_SHEETS.includes("PEGÁ_AQUÍ")) return;

    try {
      await fetch(URL_GOOGLE_SHEETS, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ref_no: refNo,
          estado: estado,
          cliente_nombre: clienteNombre,
          vendedor_nombre: vendedorNombre
        })
      });
    } catch (error) {
      console.error("Error al sincronizar con Sheets:", error);
    }
  }

  const getDisplayRole = (rol, userEmail) => {
    if (rol === 'admin') return 'Administrador/a';
    if (rol === 'stock_manager') return 'Gestor de Stock';
    if (rol === 'vendedor') {
      if (userEmail === 'aracelylarrosa2005@gmail.com') return 'Vendedora';
      return 'Vendedor';
    }
    return rol || 'Usuario';
  };

  async function actualizarPresencia(userId, enLinea = true) {
    if (!userId) return;
    const ahoraIso = new Date().toISOString();
    const { error } = await supabase
      .from('profiles')
      .update({
        last_seen_at: ahoraIso,
        is_online: enLinea
      })
      .eq('id', userId);

    if (error) {
      console.error('Error actualizando presencia:', error.message);
    }
  }

  async function registrarLoginEnBD(userId, userEmail, profData, forzarRegistro = false) {
    if (!userId) return;
    const ahora = Date.now();

    await actualizarPresencia(userId, true);

    if (
      !forzarRegistro &&
      ultimoLoginRegistradoRef.current.userId === userId &&
      ahora - ultimoLoginRegistradoRef.current.timestamp < 60000
    ) {
      return;
    }

    ultimoLoginRegistradoRef.current = { userId, timestamp: ahora };

    const { error } = await supabase.from('login_logs').insert([{
      user_id: userId,
      email: userEmail || profData?.email || 'sin_correo',
      user_name: profData?.nombre || userEmail || 'Usuario',
      rol: profData?.rol || 'vendedor'
    }]);

    if (error) {
      console.error('No se pudo guardar el registro de login:', error.message);
      setErrorLogsMsg('Error al guardar login en BD: ' + error.message);
    } else {
      setErrorLogsMsg('');
    }
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      if (session) {
        fetchProfileAndData(session.user.id, session.user.email, true, false);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === 'TOKEN_REFRESHED') {
        if (session) {
          setSession(session);
          actualizarPresencia(session.user.id, true);
        }
        return;
      }

      if (event === 'SIGNED_OUT' || !session) {
        setSession(null);
        setProfile(null);
        setLoginLogs([]);
        setLoading(false);
        return;
      }

      if (event === 'SIGNED_IN') {
        setSession(session);
        setProfile(prevProfile => {
          const yaCargado = prevProfile && prevProfile.id === session.user.id;
          fetchProfileAndData(session.user.id, session.user.email, !yaCargado, !yaCargado);
          return prevProfile;
        });
      }
    });

    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      checkExpiredReservations(now);
    }, 1000);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!session?.user?.id) return;
    actualizarPresencia(session.user.id, true);

    const heartbeat = setInterval(() => {
      if (document.visibilityState === 'visible') {
        actualizarPresencia(session.user.id, true);
      }
    }, 20000);

    const handleBeforeUnload = () => {
      actualizarPresencia(session.user.id, false);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session || !esSuperAdminGerardo) return;

    const channel = supabase
      .channel('gerardo-presencia-logins')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        async () => {
          const { data: profilesRefrescados } = await supabase.from('profiles').select('*');
          if (profilesRefrescados) setAllProfiles(profilesRefrescados);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'login_logs' },
        async () => {
          const { data: logsData } = await supabase
            .from('login_logs')
            .select('*')
            .order('logged_in_at', { ascending: false })
            .limit(200);
          if (logsData) setLoginLogs(logsData);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id, esSuperAdminGerardo]);

  useEffect(() => {
    if (session && profile) {
      loadVehiclesByView(vistaActual);
    }
  }, [vistaActual, orden]);

  async function fetchProfileAndData(userId, userEmail, showFullLoader = false, debeRegistrarLogin = false) {
    if (showFullLoader) setLoading(true);
    try {
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (prof) {
        prof.email = userEmail;
      }
      setProfile(prof);

      if (debeRegistrarLogin) {
        await registrarLoginEnBD(userId, userEmail, prof, true);
      } else if (userId) {
        await actualizarPresencia(userId, true);
      }

      const { data: profilesData } = await supabase.from('profiles').select('*');
      if (profilesData) setAllProfiles(profilesData);

      const esGerardo = (userEmail && userEmail.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase());
      await loadAllData(esGerardo);
    } finally {
      if (showFullLoader) setLoading(false);
    }
  }

  async function handleLogout() {
    if (session?.user?.id) {
      await actualizarPresencia(session.user.id, false);
    }
    await supabase.auth.signOut();
  }

  async function handleChangeUserRole(targetUser, nuevoRol) {
    if (!esSuperAdminGerardo) {
      return alert('Solo Gerardo tiene permiso para modificar roles.');
    }
    if (!targetUser || targetUser.id === profile?.id) {
      return alert('No podés cambiar tu propio rol desde este panel.');
    }

    setUpdatingRoleUserId(targetUser.id);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ rol: nuevoRol })
        .eq('id', targetUser.id)
        .select('id, nombre, rol');

      if (error) {
        alert('Error al actualizar rol: ' + error.message);
        return;
      }

      if (!data || data.length === 0) {
        alert('Supabase no actualizó ninguna fila. Revisá la política RLS de UPDATE en "profiles" para tu correo.');
        return;
      }

      setAllProfiles(prev =>
        prev.map(p => (p.id === targetUser.id ? { ...p, rol: nuevoRol } : p))
      );
      alert(`✅ Rol de ${targetUser.nombre || 'usuario'} actualizado a "${getDisplayRole(nuevoRol, targetUser.email)}".`);
    } finally {
      setUpdatingRoleUserId(null);
    }
  }

  async function handleReassignReservationCreator(reservationObj, nuevoVendedorId) {
    if (!esSuperAdminGerardo) {
      return alert('Solo el Superadministrador puede cambiar el creador de una reserva/factura.');
    }
    if (!reservationObj || !nuevoVendedorId || nuevoVendedorId === reservationObj.vendedor_id) {
      return;
    }

    const nuevoPerfil = allProfiles.find(p => p.id === nuevoVendedorId);
    const nuevoNombre = nuevoPerfil?.nombre || nuevoPerfil?.email || 'Usuario';

    setReassigningResId(reservationObj.id);
    try {
      const { data, error } = await supabase
        .from('reservations')
        .update({ vendedor_id: nuevoVendedorId })
        .eq('id', reservationObj.id)
        .select('*, profiles(nombre, email)')
        .single();

      if (error) {
        alert('Error al cambiar el creador de la reserva: ' + error.message);
        return;
      }

      const updatedRes = {
        ...reservationObj,
        ...(data || {}),
        vendedor_id: nuevoVendedorId,
        profiles: data?.profiles || { nombre: nuevoNombre, email: nuevoPerfil?.email || '' }
      };

      setReservations(prev =>
        prev.map(r => (r.id === reservationObj.id ? updatedRes : r))
      );

      setReassignDrafts(prev => {
        const next = { ...prev };
        delete next[reservationObj.id];
        return next;
      });

      const vehiculoAfectado = vehicles.find(v => v.id === reservationObj.vehicle_id);
      if (vehiculoAfectado) {
        await sincronizarConGoogleSheets(
          vehiculoAfectado.ref_no,
          vehiculoAfectado.estado || 'reservado',
          reservationObj.cliente_nombre || '',
          nuevoNombre
        );
      }

      await loadAllData(true);
      alert(`✅ Creador de la reserva/factura actualizado a ${nuevoNombre}.`);
    } finally {
      setReassigningResId(null);
    }
  }

  async function loadAllData(esGerardoActual = esSuperAdminGerardo) {
    const { data: rData } = await supabase.from('reservations').select('*, profiles(nombre, email)').order('fecha_inicio', { ascending: false });
    const reservasActualizadas = rData || [];
    setReservations(reservasActualizadas);

    const { data: pData } = await supabase.from('payment_receipts').select('*, profiles!payment_receipts_vendedor_id_fkey(nombre, email)').order('subido_el', { ascending: false });
    if (pData) setReceipts(pData || []);

    const { data: hData } = await supabase.from('historial_precios').select('*, profiles(nombre)').order('fecha', { ascending: false });
    if (hData) setHistorialPrecios(hData || []);

    if (esGerardoActual) {
      const { data: profilesRefrescados } = await supabase.from('profiles').select('*');
      if (profilesRefrescados) setAllProfiles(profilesRefrescados);

      const { data: logsData, error: logsError } = await supabase
        .from('login_logs')
        .select('*')
        .order('logged_in_at', { ascending: false })
        .limit(200);

      if (logsError) {
        setErrorLogsMsg('No se pudieron cargar login_logs: ' + logsError.message);
      } else {
        setErrorLogsMsg('');
        setLoginLogs(logsData || []);
      }
    }

    await loadVehiclesByView(vistaActual, reservasActualizadas);
  }

  async function loadVehiclesByView(vista, reservasOverride = null) {
    let query = supabase.from('vehicles').select('*');

    if (vista === 'vendidos') {
      query = query.eq('estado', 'vendido');
    } else {
      query = query.neq('estado', 'vendido');
    }

    if (orden === 'recientes') {
      query = query.order('creado_el', { ascending: false });
    } else if (orden === 'precio_asc') {
      query = query.order('precio', { ascending: true });
    } else if (orden === 'precio_desc') {
      query = query.order('precio', { ascending: false });
    } else if (orden === 'anio_desc') {
      query = query.order('anio', { ascending: false });
    } else if (orden === 'anio_asc') {
      query = query.order('anio', { ascending: true });
    }

    const { data: vData } = await query;
    if (vData) {
      setVehicles(vData || []);
      aplicarFiltrosLocales(vData || [], reservasOverride ?? reservations, vistaActual, filters, orden);
    }
  }

  function aplicarFiltrosLocales(listaVehiculos, listaReservas, vista, currentFilters, currentOrden) {
    const marcasSel = (currentFilters.marcas || []).map(m => m.trim().toLowerCase());
    const modelosSel = (currentFilters.modelos || []).map(m => m.trim().toLowerCase());
    const aniosSel = (currentFilters.anios || []).map(a => String(a).trim());

    let resultado = listaVehiculos.filter(car => {
      const activeRes = listaReservas.find(r => {
        if (r.vehicle_id !== car.id) return false;
        if (!['activa', 'revision_pago', 'extendida'].includes(r.estado)) return false;
        if (new Date(r.fecha_limite) <= new Date()) return false;
        return true;
      });

      const estaReservado = Boolean(activeRes);

      if (vista === 'activos' && estaReservado) return false;
      if (vista === 'reservados' && !estaReservado) return false;

      const matchMarca =
        marcasSel.length === 0 ||
        (car.marca && marcasSel.includes(car.marca.trim().toLowerCase()));

      const matchModelo =
        modelosSel.length === 0 ||
        (car.modelo && modelosSel.includes(car.modelo.trim().toLowerCase()));

      const matchAnio =
        aniosSel.length === 0 ||
        (car.anio !== null && car.anio !== undefined && aniosSel.includes(String(car.anio).trim()));

      const matchChasis =
        currentFilters.chasis === '' ||
        (car.vin_chasis && car.vin_chasis.toLowerCase().includes(currentFilters.chasis.toLowerCase()));

      let matchRef = true;
      if (currentFilters.refNo && currentFilters.refNo.trim() !== '') {
        const refsBuscadas = currentFilters.refNo
          .split(/[\s,]+/)
          .map(r => r.trim().toLowerCase())
          .filter(Boolean);

        const refVehiculo = car.ref_no ? String(car.ref_no).trim().toLowerCase() : '';
        matchRef = refsBuscadas.some(ref => refVehiculo.includes(ref));
      }

      let matchVendedor = true;
      if (currentFilters.vendedorId !== '') {
        matchVendedor = activeRes && activeRes.vendedor_id === currentFilters.vendedorId;
      }

      return matchMarca && matchModelo && matchAnio && matchChasis && matchRef && matchVendedor;
    });

    setFilteredVehicles(resultado);
    setSelectedVehicleIds([]);
  }

  async function checkExpiredReservations(now) {
    if (reservations.length === 0) return;
    const expiradas = reservations.filter(
      res => ['activa', 'extendida', 'revision_pago'].includes(res.estado) && new Date(res.fecha_limite) <= now
    );
    if (expiradas.length === 0) return;

    for (const res of expiradas) {
      await supabase.from('reservations').update({ estado: 'vencida' }).eq('id', res.id);
      await supabase.from('vehicles').update({ estado: 'disponible' }).eq('id', res.vehicle_id);

      const vehiculoAfectado = vehicles.find(v => v.id === res.vehicle_id);
      if (vehiculoAfectado) {
        sincronizarConGoogleSheets(vehiculoAfectado.ref_no, 'disponible', '', '');
      }
    }

    await loadAllData(esSuperAdminGerardo);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError('Correo o contraseña incorrectos.');
      return;
    }
    if (data?.user) {
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
      await registrarLoginEnBD(data.user.id, data.user.email, prof, true);
    }
  }

  async function handleCreateVehicle(e) {
    e.preventDefault();
    const { error } = await supabase.from('vehicles').insert([{
      ...newCar,
      precio: parseFloat(newCar.precio),
      anio: parseInt(newCar.anio),
      estado: 'en_taller_logistica',
      publicado_para_venta: false,
      creado_por: profile.id
    }]);
    if (error) alert('Error: ' + error.message);
    else {
      setNewCar({ ref_no: '', vin_chasis: '', marca: 'Toyota', modelo: '', anio: 2020, color: '', precio: '', imagen_url: '' });
      loadAllData(esSuperAdminGerardo);
      alert('Vehículo guardado en Stock Interno.');
    }
  }

  async function handleUpdateVehicle(e) {
    e.preventDefault();
    if (!editingCar) return;

    const vehiculoOriginal = vehicles.find(v => v.id === editingCar.id);
    const precioViejo = vehiculoOriginal ? parseFloat(vehiculoOriginal.precio) : 0;
    const precioNuevo = parseFloat(editingCar.precio);

    const { error } = await supabase.from('vehicles').update({
      ref_no: editingCar.ref_no,
      vin_chasis: editingCar.vin_chasis,
      marca: editingCar.marca,
      modelo: editingCar.modelo,
      anio: parseInt(editingCar.anio),
      color: editingCar.color,
      precio: precioNuevo,
      precio_anterior: precioViejo !== precioNuevo ? precioViejo : (vehiculoOriginal?.precio_anterior || null),
      imagen_url: editingCar.imagen_url
    }).eq('id', editingCar.id);

    if (error) {
      alert('Error al actualizar: ' + error.message);
      return;
    }

    if (precioNuevo < precioViejo) {
      const diferencia = precioViejo - precioNuevo;
      await supabase.from('historial_precios').insert([{
        vehiculo_id: editingCar.id,
        precio_anterior: precioViejo,
        precio_nuevo: precioNuevo,
        diferencia: diferencia,
        cambiado_por: profile.id
      }]);
    }

    setEditingCar(null);
    loadAllData(esSuperAdminGerardo);
    alert('¡Vehículo actualizado con éxito!');
  }

  async function handlePublishVehicle(carId) {
    await supabase.from('vehicles').update({ publicado_para_venta: true, estado: 'disponible' }).eq('id', carId);
    loadAllData(esSuperAdminGerardo);
  }

  async function eliminarVehiculosEnBD(ids) {
    const { data: resAsociadas } = await supabase
      .from('reservations')
      .select('id')
      .in('vehicle_id', ids);

    if (resAsociadas && resAsociadas.length > 0) {
      const resIds = resAsociadas.map(r => r.id);
      await supabase.from('payment_receipts').delete().in('reservation_id', resIds);
    }

    const { error: errRes } = await supabase.from('reservations').delete().in('vehicle_id', ids);
    if (errRes) {
      return { deletedIds: [], error: `No se pudieron eliminar las reservas asociadas: ${errRes.message}` };
    }

    const { error: errHist } = await supabase.from('historial_precios').delete().in('vehiculo_id', ids);
    if (errHist) {
      return { deletedIds: [], error: `No se pudo eliminar el historial de precios: ${errHist.message}` };
    }

    const { data: deletedRows, error: errVeh } = await supabase
      .from('vehicles')
      .delete()
      .in('id', ids)
      .select('id');

    if (errVeh) {
      return { deletedIds: [], error: errVeh.message };
    }

    const deletedIds = (deletedRows || []).map(r => r.id);
    if (deletedIds.length === 0) {
      return {
        deletedIds: [],
        error: 'Supabase no eliminó ninguna fila (0 afectadas). Revisá que la tabla "vehicles" tenga una política RLS de DELETE habilitada para tu usuario.'
      };
    }

    return { deletedIds, error: null };
  }

  async function handleDeleteVehicle(carId) {
    if (!confirm('¿Estás seguro de eliminar esta unidad permanentemente del sistema?')) return;

    const { deletedIds, error } = await eliminarVehiculosEnBD([carId]);
    if (error) {
      alert('Error al eliminar: ' + error);
      return;
    }

    setVehicles(prev => prev.filter(v => !deletedIds.includes(v.id)));
    setFilteredVehicles(prev => prev.filter(v => !deletedIds.includes(v.id)));
    setSelectedVehicleIds(prev => prev.filter(id => !deletedIds.includes(id)));
    await loadAllData(esSuperAdminGerardo);
    alert('Vehículo eliminado con éxito.');
  }

  async function handleMasiveDelete() {
    if (selectedVehicleIds.length === 0) return alert('No hay unidades seleccionadas.');
    if (!confirm(`⚠️ ¿Estás seguro de ELIMINAR PERMANENTEMENTE las ${selectedVehicleIds.length} unidades seleccionadas? Esta acción no se puede deshacer.`)) return;

    const totalSeleccionadas = selectedVehicleIds.length;
    const { deletedIds, error } = await eliminarVehiculosEnBD(selectedVehicleIds);

    if (error) {
      alert('Error al eliminar unidades: ' + error);
      return;
    }

    setVehicles(prev => prev.filter(v => !deletedIds.includes(v.id)));
    setFilteredVehicles(prev => prev.filter(v => !deletedIds.includes(v.id)));
    setSelectedVehicleIds([]);
    await loadAllData(esSuperAdminGerardo);

    if (deletedIds.length < totalSeleccionadas) {
      alert(`Se eliminaron ${deletedIds.length} de ${totalSeleccionadas} unidades. Revisá permisos RLS en Supabase.`);
    } else {
      alert(`✅ ${deletedIds.length} unidad(es) eliminada(s) con éxito.`);
    }
  }

  function abrirModalLevantarReserva(car) {
    const historialUnidad = reservations
      .filter(r => r.vehicle_id === car.id)
      .sort((a, b) => new Date(b.fecha_limite || b.fecha_inicio) - new Date(a.fecha_limite || a.fecha_inicio));

    const ultima = historialUnidad[0] || null;
    const defaultFecha = new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 16);

    setLiftingCar({ car, lastRes: ultima });
    setLiftClienteNombre(ultima?.cliente_nombre || '');
    setLiftClienteDoc(ultima?.cliente_doc || '');
    setLiftVendedorId(ultima?.vendedor_id || profile.id);
    setLiftFechaLimite(defaultFecha);
  }

  async function handleLiftReservation(e) {
    e.preventDefault();
    if (!liftingCar) return;
    if (profile.rol !== 'admin') return alert('Solo administradores pueden levantar reservas caídas.');
    if (!liftFechaLimite) return alert('Seleccioná una nueva fecha y hora límite.');

    const { car, lastRes } = liftingCar;
    const nuevaFechaISO = new Date(liftFechaLimite).toISOString();

    await supabase
      .from('reservations')
      .update({ estado: 'cancelada_por_admin' })
      .eq('vehicle_id', car.id)
      .in('estado', ['activa', 'extendida', 'revision_pago']);

    let resError = null;

    if (lastRes && ['vencida', 'cancelada', 'cancelada_por_admin'].includes(lastRes.estado)) {
      const { error } = await supabase
        .from('reservations')
        .update({
          vendedor_id: liftVendedorId || profile.id,
          cliente_nombre: liftClienteNombre.trim(),
          cliente_doc: liftClienteDoc.trim(),
          fecha_limite: nuevaFechaISO,
          estado: 'extendida'
        })
        .eq('id', lastRes.id);
      resError = error;
    } else {
      const { error } = await supabase
        .from('reservations')
        .insert([{
          vehicle_id: car.id,
          vendedor_id: liftVendedorId || profile.id,
          cliente_nombre: liftClienteNombre.trim(),
          cliente_doc: liftClienteDoc.trim(),
          fecha_limite: nuevaFechaISO,
          estado: 'activa'
        }]);
      resError = error;
    }

    if (resError) {
      return alert('Error al levantar la reserva: ' + resError.message);
    }

    const { error: carError } = await supabase
      .from('vehicles')
      .update({ estado: 'reservado', publicado_para_venta: true })
      .eq('id', car.id);

    if (carError) {
      return alert('Se reactivó la reserva, pero falló actualizar el vehículo: ' + carError.message);
    }

    const vendedorPerfil = allProfiles.find(p => p.id === (liftVendedorId || profile.id));
    await sincronizarConGoogleSheets(
      car.ref_no,
      'reservado',
      liftClienteNombre.trim(),
      vendedorPerfil?.nombre || profile.nombre
    );

    setLiftingCar(null);
    await loadAllData(esSuperAdminGerardo);
    alert(`✅ Reserva levantada para ${car.marca} ${car.modelo} (${car.ref_no || car.vin_chasis}).`);
  }

  async function handleSaveExtendedDate(resId) {
    if (!nuevaFechaExt) return alert('Selecciona una fecha y hora válidas.');

    const { error } = await supabase.from('reservations').update({
      fecha_limite: new Date(nuevaFechaExt).toISOString(),
      estado: 'extendida'
    }).eq('id', resId);

    if (error) {
      alert('Error al extender la reserva: ' + error.message);
    } else {
      setExtendingResId(null);
      setNuevaFechaExt('');
      loadAllData(esSuperAdminGerardo);
      alert('¡Reserva extendida exitosamente!');
    }
  }

  async function handleMasiveExtend() {
    if (!masiveFechaExt) return alert('Selecciona una fecha y hora válidas.');
    if (selectedVehicleIds.length === 0) return alert('No hay unidades seleccionadas.');

    const reservasActivasSeleccionadas = selectedVehicleIds
      .map(carId => reservations.find(r => r.vehicle_id === carId && ['activa', 'revision_pago', 'extendida'].includes(r.estado) && new Date(r.fecha_limite) > currentTime))
      .filter(Boolean);

    if (reservasActivasSeleccionadas.length === 0) {
      return alert('Ninguna de las unidades seleccionadas tiene una reserva activa para extender.');
    }

    if (!confirm(`¿Estás seguro de extender la reserva para ${reservasActivasSeleccionadas.length} unidad(es) reservada(s)?`)) return;

    const nuevaFechaISO = new Date(masiveFechaExt).toISOString();
    let extendidas = 0;

    for (const activeRes of reservasActivasSeleccionadas) {
      const { error } = await supabase.from('reservations').update({
        fecha_limite: nuevaFechaISO,
        estado: 'extendida'
      }).eq('id', activeRes.id);

      if (!error) extendidas++;
    }

    setShowMasiveExtendModal(false);
    setMasiveFechaExt('');
    setSelectedVehicleIds([]);
    await loadAllData(esSuperAdminGerardo);
    alert(`✅ Se extendieron ${extendidas} reserva(s) exitosamente.`);
  }

  async function handleMasiveReserve(e) {
    e.preventDefault();
    if (selectedVehicleIds.length === 0) return alert('No hay unidades seleccionadas.');

    const limite = new Date(Date.now() + masiveHorasReserva * 3600000).toISOString();
    let reservadas = 0;
    let omitidas = 0;

    for (const carId of selectedVehicleIds) {
      const car = vehicles.find(v => v.id === carId);
      if (!car || car.estado === 'vendido' || !car.publicado_para_venta) {
        omitidas++;
        continue;
      }

      const yaReservada = reservations.some(r =>
        r.vehicle_id === carId &&
        ['activa', 'revision_pago', 'extendida'].includes(r.estado) &&
        new Date(r.fecha_limite) > currentTime
      );
      if (yaReservada) {
        omitidas++;
        continue;
      }

      if (profile.rol !== 'admin') {
        const ultimaReservaCaida = reservations.find(
          r => r.vehicle_id === carId &&
               r.vendedor_id === profile.id &&
               ['vencida', 'cancelada', 'cancelada_por_admin'].includes(r.estado)
        );
        if (ultimaReservaCaida) {
          const fechaCaida = new Date(ultimaReservaCaida.fecha_limite || ultimaReservaCaida.fecha_inicio);
          if (currentTime - fechaCaida < 24 * 3600 * 1000) {
            omitidas++;
            continue;
          }
        }
      }

      const { error } = await supabase.from('reservations').insert([{
        vehicle_id: carId,
        vendedor_id: profile.id,
        cliente_nombre: masiveClienteNombre,
        cliente_doc: masiveClienteDoc,
        fecha_limite: limite,
        estado: 'activa'
      }]);

      if (!error) {
        await supabase.from('vehicles').update({ estado: 'reservado' }).eq('id', carId);
        await sincronizarConGoogleSheets(car.ref_no, 'reservado', masiveClienteNombre, profile.nombre);
        reservadas++;
      } else {
        omitidas++;
      }
    }

    setShowMasiveReserveModal(false);
    setMasiveClienteNombre('');
    setMasiveClienteDoc('');
    setSelectedVehicleIds([]);
    await loadAllData(esSuperAdminGerardo);

    if (reservadas === 0) {
      alert('No se pudo reservar ninguna de las unidades seleccionadas (verificá que estén disponibles y habilitadas para venta).');
    } else if (omitidas > 0) {
      alert(`✅ Se reservaron ${reservadas} unidad(es). (${omitidas} omitida(s) por estar ya reservadas, no habilitadas o penalizadas).`);
    } else {
      alert(`✅ ¡${reservadas} unidad(es) reservada(s) con éxito!`);
    }
  }

  function toggleSelectVehicle(carId) {
    if (selectedVehicleIds.includes(carId)) {
      setSelectedVehicleIds(selectedVehicleIds.filter(id => id !== carId));
    } else {
      setSelectedVehicleIds([...selectedVehicleIds, carId]);
    }
  }

  function handleSelectAll() {
    if (selectedVehicleIds.length === filteredVehicles.length) {
      setSelectedVehicleIds([]);
    } else {
      setSelectedVehicleIds(filteredVehicles.map(car => car.id));
    }
  }

  function handleSearchFilters(e) {
    if (e) e.preventDefault();
    setOpenDropdown(null);
    aplicarFiltrosLocales(vehicles, reservations, vistaActual, filters, orden);
  }

  function handleResetFilters() {
    const emptyFilters = { marcas: [], modelos: [], anios: [], chasis: '', refNo: '', vendedorId: '' };
    setFilters(emptyFilters);
    setOpenDropdown(null);
    aplicarFiltrosLocales(vehicles, reservations, vistaActual, emptyFilters, orden);
  }

  function exportarAExcel() {
    const autosAExportar = selectedVehicleIds.length > 0
      ? filteredVehicles.filter(car => selectedVehicleIds.includes(car.id))
      : filteredVehicles;

    if (autosAExportar.length === 0) {
      return alert('No hay unidades seleccionadas para exportar.');
    }

    const headers = ['Nro Referencia', 'Chasis / VIN', 'Marca', 'Modelo', 'Anio', 'Color', 'Precio ($)', 'Estado', 'Vendedor'];

    const rows = autosAExportar.map(car => {
      const activeRes = reservations.find(r => r.vehicle_id === car.id && ['activa', 'revision_pago', 'extendida'].includes(r.estado));
      const estaReservado = Boolean(activeRes && new Date(activeRes.fecha_limite) > new Date());

      let estadoTexto = 'DISPONIBLE';
      if (car.estado === 'vendido') {
        estadoTexto = 'VENDIDO';
      } else if (estaReservado) {
        estadoTexto = 'RESERVADO';
      }

      const vendedorNombre = (estaReservado && activeRes && activeRes.profiles?.nombre) ? activeRes.profiles.nombre : '';

      return [
        car.ref_no || 'N/D',
        car.vin_chasis || '',
        car.marca || '',
        car.modelo || '',
        car.anio || '',
        car.color || '',
        car.precio || 0,
        estadoTexto,
        vendedorNombre
      ];
    });

    let csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `GS_Import_Stock_${vistaActual}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleCreateReservation(e) {
    e.preventDefault();
    if (!selectedCar) return;

    if (profile.rol !== 'admin') {
      const ultimaReservaCaida = reservations.find(
        r => r.vehicle_id === selectedCar.id &&
             r.vendedor_id === profile.id &&
             ['vencida', 'cancelada', 'cancelada_por_admin'].includes(r.estado)
      );

      if (ultimaReservaCaida) {
        const fechaCaida = new Date(ultimaReservaCaida.fecha_limite || ultimaReservaCaida.fecha_inicio);
        const msTranscurridos = currentTime - fechaCaida;
        const ms24Horas = 24 * 3600 * 1000;

        if (msTranscurridos < ms24Horas) {
          const horasRestantes = Math.ceil((ms24Horas - msTranscurridos) / 3600000);
          setSelectedCar(null);
          return alert(`🚫 Estás penalizado en esta unidad específica por 24 horas debido a una reserva caída. Podés reservar cualquier otro vehículo, pero este unitario estará disponible para vos en ${horasRestantes} hora(s).`);
        }
      }
    }

    const limite = new Date(Date.now() + horasReserva * 3600000).toISOString();
    const { error } = await supabase.from('reservations').insert([{
      vehicle_id: selectedCar.id, vendedor_id: profile.id, cliente_nombre: clienteNombre,
      cliente_doc: clienteDoc, fecha_limite: limite, estado: 'activa'
    }]);

    if (error) return alert('Error al reservar: ' + error.message);
    await supabase.from('vehicles').update({ estado: 'reservado' }).eq('id', selectedCar.id);

    await sincronizarConGoogleSheets(selectedCar.ref_no, 'reservado', clienteNombre, profile.nombre);

    setSelectedCar(null); setClienteNombre(''); setClienteDoc('');
    loadAllData(esSuperAdminGerardo);
    alert('¡Vehículo reservado con éxito!');
  }

  async function handleUploadReceipt(e) {
    e.preventDefault();
    if (!archivo) return alert('Adjuntá el comprobante.');
    setUploading(true);
    const ext = archivo.name.split('.').pop();
    const fileName = `recibo_${selectedReservation.id}_${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('comprobantes-transferencia').upload(fileName, archivo);
    if (upErr) { setUploading(false); return alert('Error al subir: ' + upErr.message); }
    const { data: urlData } = supabase.storage.from('comprobantes-transferencia').getPublicUrl(fileName);

    await supabase.from('payment_receipts').insert([{
      reservation_id: selectedReservation.id, vendedor_id: profile.id, monto_transferido: parseFloat(monto),
      banco_origen: banco, nro_comprobante: nroComprobante, archivo_url: urlData.publicUrl, estado: 'pendiente_revision'
    }]);
    await supabase.from('reservations').update({ estado: 'revision_pago' }).eq('id', selectedReservation.id);
    await supabase.from('vehicles').update({ estado: 'seña_en_revision' }).eq('id', selectedReservation.vehicle_id);
    setUploading(false); setSelectedReservation(null); setMonto(''); setBanco(''); setNroComprobante(''); setArchivo(null);
    loadAllData(esSuperAdminGerardo);
  }

  async function handleCancelMyReservation(reservationId, carId) {
    if (!confirm('¿Estás seguro de anular esta reserva? El vehículo volverá a estar disponible para los demás vendedores.')) return;

    let targetResId = reservationId;
    if (!targetResId) {
      const resActivaEncontrada = reservations.find(r => r.vehicle_id === carId && ['activa', 'revision_pago', 'extendida'].includes(r.estado));
      if (resActivaEncontrada) targetResId = resActivaEncontrada.id;
    }

    if (!targetResId) {
      return alert('No se encontró una reserva activa para anular en esta unidad.');
    }

    const { error: errRes } = await supabase
      .from('reservations')
      .update({ estado: 'cancelada' })
      .eq('id', targetResId);

    if (errRes) {
      console.error("Error al anular reserva:", errRes);
      return alert('Error al anular la reserva: ' + errRes.message);
    }

    const { error: errCar } = await supabase
      .from('vehicles')
      .update({ estado: 'disponible' })
      .eq('id', carId);

    if (errCar) {
      console.error("Error al liberar vehículo:", errCar);
      return alert('La reserva se anuló, pero hubo un error al liberar el vehículo en el stock.');
    }

    setReservations(prev => prev.map(r => r.id === targetResId ? {...r, estado: 'cancelada'} : r));
    setVehicles(prev => prev.map(v => v.id === carId ? {...v, estado: 'disponible'} : v));

    const vehiculoAfectado = vehicles.find(v => v.id === carId);
    if (vehiculoAfectado) {
      await sincronizarConGoogleSheets(vehiculoAfectado.ref_no, 'disponible', '', '');
    }

    await loadAllData(esSuperAdminGerardo);
    alert('¡Reserva anulada correctamente! El vehículo ya está disponible en el stock.');
  }

  async function handleAdminCancelReservation(reservationId, carId) {
    if (!confirm('⚠️ [ADMIN] ¿Estás seguro de dar de baja la reserva activa de este vendedor? El vehículo volverá a estar disponible inmediatamente.')) return;

    await supabase.from('reservations').update({ estado: 'cancelada' }).eq('id', reservationId);
    await supabase.from('vehicles').update({ estado: 'disponible' }).eq('id', carId);

    setReservations(prev => prev.map(r => r.id === reservationId ? {...r, estado: 'cancelada'} : r));
    setVehicles(prev => prev.map(v => v.id === carId ? {...v, estado: 'disponible'} : v));

    const vehiculoAfectado = vehicles.find(v => v.id === carId);
    if (vehiculoAfectado) {
      await sincronizarConGoogleSheets(vehiculoAfectado.ref_no, 'disponible', '', '');
    }

    loadAllData(esSuperAdminGerardo);
    alert('Reserva dada de baja por el administrador con éxito.');
  }

  async function handleReleaseOrSell(carId, nuevoEstado) {
    await supabase.from('vehicles').update({ estado: nuevoEstado }).eq('id', carId);
    if (nuevoEstado === 'disponible') {
      await supabase.from('reservations').update({ estado: 'cancelada' }).eq('vehicle_id', carId).in('estado', ['activa', 'revision_pago', 'extendida']);
    }

    setVehicles(prev => prev.map(v => v.id === carId ? {...v, estado: nuevoEstado} : v));

    const vehiculoAfectado = vehicles.find(v => v.id === carId);
    if (vehiculoAfectado) {
      await sincronizarConGoogleSheets(vehiculoAfectado.ref_no, nuevoEstado, '', '');
    }

    loadAllData(esSuperAdminGerardo);
  }

  function formatTimeRemaining(fechaLimite) {
    const diff = new Date(fechaLimite) - currentTime;
    if (diff <= 0) return '⏰ RESERVA VENCIDA (CAÍDA)';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return d > 0 ? `${d}d ${h}h ${m}m ${s}s restantes` : `${h}h ${m}m ${s}s restantes`;
  }

  function calcularDiasEnStock(fechaCreacion) {
    if (!fechaCreacion) return 'Recién cargado';
    const diffTime = Math.abs(currentTime - new Date(fechaCreacion));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return '⏱ Cargado hoy (0 días)';
    return `⏱ ${diffDays} día(s) en stock`;
  }

  function formatearFechaHoraPy(fechaIso) {
    if (!fechaIso) return 'Sin registro';
    try {
      return new Date(fechaIso).toLocaleString('es-PY', {
        timeZone: 'America/Asuncion',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return new Date(fechaIso).toLocaleString();
    }
  }

  function usuarioEstaEnLinea(userProfile) {
    if (!userProfile) return false;
    if (userProfile.id === session?.user?.id) return true;
    if (userProfile.is_online === false) return false;
    if (!userProfile.last_seen_at) return false;
    const diffMs = currentTime.getTime() - new Date(userProfile.last_seen_at).getTime();
    return diffMs <= 75 * 1000;
  }

  const perfilesFiltradosPresencia = allProfiles.filter(u => {
    const matchUser = filtroLogUsuario === '' || u.id === filtroLogUsuario;
    const texto = filtroLogTexto.trim().toLowerCase();
    const matchTexto =
      texto === '' ||
      (u.nombre && u.nombre.toLowerCase().includes(texto)) ||
      (u.email && u.email.toLowerCase().includes(texto)) ||
      (u.rol && u.rol.toLowerCase().includes(texto));
    return matchUser && matchTexto;
  });

  const logsFiltrados = loginLogs.filter(log => {
    const matchUser = filtroLogUsuario === '' || log.user_id === filtroLogUsuario;
    const texto = filtroLogTexto.trim().toLowerCase();
    const matchTexto =
      texto === '' ||
      (log.user_name && log.user_name.toLowerCase().includes(texto)) ||
      (log.email && log.email.toLowerCase().includes(texto)) ||
      (log.rol && log.rol.toLowerCase().includes(texto));
    return matchUser && matchTexto;
  });

  const cantidadEnLinea = allProfiles.filter(u => usuarioEstaEnLinea(u)).length;

  if (loading) return <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif' }}>Cargando sistema...</div>;

  if (!session || !profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', fontFamily: 'sans-serif' }}>
        <form onSubmit={handleLogin} style={{ background: '#fff', padding: 32, borderRadius: 12, width: 340 }}>
          <h2 style={{ margin: '0 0 8px' }}>🚗 GS Import Export</h2>
          <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14 }}>Sistema de Stock y Reservas</p>
          {authError && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: 10, borderRadius: 6, marginBottom: 12, fontSize: 13 }}>{authError}</div>}
          <input type="email" placeholder="Correo electrónico" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: 10, marginBottom: 12, boxSizing: 'border-box' }} />
          <input type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: 10, marginBottom: 18, boxSizing: 'border-box' }} />
          <button type="submit" style={{ width: '100%', padding: 12, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}>Ingresar</button>
        </form>
      </div>
    );
  }

  const userRoleText = getDisplayRole(profile.rol, profile.email);
  const esStockManagerOAdmin = profile.rol === 'stock_manager' || profile.rol === 'admin';
  const esAdmin = profile.rol === 'admin';

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'sans-serif', color: '#0f172a' }}>
      <header style={{ background: '#0f172a', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <strong>🚗 GS Import Export — Reservas</strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, background: '#1e293b', padding: '6px 12px', borderRadius: 20 }}>👤 {profile.nombre} ({userRoleText.toUpperCase()})</span>
          <button onClick={handleLogout} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 6, cursor: 'pointer' }}>Salir</button>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: '24px auto', padding: '0 16px' }}>
        {esSuperAdminGerardo && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 10, marginBottom: 16, border: '1px solid #cbd5e1', boxShadow: '0 2px 6px rgba(15,23,42,0.04)' }}>
            <button
              type="button"
              onClick={() => {
                const next = !expandirHistorialLogin;
                setExpandirHistorialLogin(next);
                if (next) loadAllData(true);
              }}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                textAlign: 'left',
                color: '#0f172a'
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span>🕒 Estado de Conexión e Historial de Inicios de Sesión</span>
                  <span style={{ fontSize: 11, background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                    🟢 {cantidadEnLinea} en línea
                  </span>
                  <span style={{ fontSize: 11, background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                    {loginLogs.length} logins
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  Clic para {expandirHistorialLogin ? 'ocultar' : 'expandir'} presencia y registro de accesos (America/Asuncion)
                </div>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#475569' }}>
                {expandirHistorialLogin ? '▲ Ocultar' : '▼ Expandir'}
              </span>
            </button>

            {expandirHistorialLogin && (
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                  <input
                    type="text"
                    placeholder="Buscar por nombre o correo..."
                    value={filtroLogTexto}
                    onChange={e => setFiltroLogTexto(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                  />
                  <select
                    value={filtroLogUsuario}
                    onChange={e => setFiltroLogUsuario(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
                  >
                    <option value="">Todos los usuarios</option>
                    {allProfiles.map(u => (
                      <option key={u.id} value={u.id}>{u.nombre || u.email}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => loadAllData(true)}
                    style={{ padding: '6px 10px', borderRadius: 6, border: 'none', background: '#0f172a', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                  >
                    ↻ Actualizar
                  </button>
                </div>

                {errorLogsMsg && (
                  <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 12, fontWeight: 600 }}>
                    ⚠️ {errorLogsMsg}
                  </div>
                )}

                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 8 }}>
                    Estado Actual y Última Conexión por Usuario:
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
                    {perfilesFiltradosPresencia.map(u => {
                      const enLinea = usuarioEstaEnLinea(u);
                      return (
                        <div
                          key={u.id}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 8,
                            border: enLinea ? '1px solid #86efac' : '1px solid #e2e8f0',
                            background: enLinea ? '#f0fdf4' : '#f8fafc',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <strong style={{ fontSize: 13 }}>{u.nombre || u.email || 'Usuario'}</strong>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 12,
                                background: enLinea ? '#16a34a' : '#e2e8f0',
                                color: enLinea ? '#fff' : '#475569'
                              }}
                            >
                              {enLinea ? '🟢 En línea' : '⚫ Desconectado'}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: '#475569' }}>
                            Rol: <strong>{getDisplayRole(u.rol, u.email)}</strong>
                          </div>
                          <div style={{ fontSize: 11, color: '#0f172a' }}>
                            Última conexión: <strong>{enLinea ? 'En línea ahora' : formatearFechaHoraPy(u.last_seen_at)}</strong>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  Registro de Inicios de Sesión ({logsFiltrados.length}):
                </div>
                <div style={{ overflowX: 'auto', maxHeight: 280, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead style={{ background: '#f1f5f9', position: 'sticky', top: 0 }}>
                      <tr>
                        <th style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Usuario</th>
                        <th style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Estado Actual</th>
                        <th style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Rol</th>
                        <th style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Fecha y Hora de Login</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logsFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ padding: 16, textAlign: 'center', color: '#64748b' }}>
                            No hay inicios de sesión registrados con este filtro.
                          </td>
                        </tr>
                      ) : (
                        logsFiltrados.map(log => {
                          const perfilLog = allProfiles.find(p => p.id === log.user_id);
                          const enLinea = usuarioEstaEnLinea(perfilLog);
                          return (
                            <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '9px 12px' }}>
                                <div style={{ fontWeight: 700 }}>{log.user_name || 'N/D'}</div>
                                <div style={{ fontSize: 11, color: '#64748b' }}>{log.email || 'N/D'}</div>
                              </td>
                              <td style={{ padding: '9px 12px' }}>
                                <span
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: 12,
                                    background: enLinea ? '#dcfce7' : '#f1f5f9',
                                    color: enLinea ? '#15803d' : '#475569'
                                  }}
                                >
                                  {enLinea ? '🟢 En línea' : '⚫ Desconectado'}
                                </span>
                              </td>
                              <td style={{ padding: '9px 12px' }}>
                                <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>
                                  {getDisplayRole(log.rol, log.email)}
                                </span>
                              </td>
                              <td style={{ padding: '9px 12px', color: '#0f172a', fontWeight: 600 }}>
                                {formatearFechaHoraPy(log.logged_in_at)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {esSuperAdminGerardo && (
          <div style={{ background: '#fff', padding: 16, borderRadius: 10, marginBottom: 24, border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(15,23,42,0.04)' }}>
            <button
              type="button"
              onClick={() => setExpandirRolesEquipo(prev => !prev)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                textAlign: 'left',
                color: '#0f172a'
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>👥 Gestión de Roles del Equipo</span>
                  <span style={{ fontSize: 11, background: '#f1f5f9', color: '#334155', padding: '2px 8px', borderRadius: 12, fontWeight: 700 }}>
                    {allProfiles.length} usuarios
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  Clic para {expandirRolesEquipo ? 'ocultar' : 'expandir'} permisos y roles del equipo
                </div>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#475569' }}>
                {expandirRolesEquipo ? '▲ Ocultar' : '▼ Expandir'}
              </span>
            </button>

            {expandirRolesEquipo && (
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                  {allProfiles.map(u => {
                    const esEzequiel = u.nombre && u.nombre.toLowerCase().includes('ezequiel');
                    const estaActualizando = updatingRoleUserId === u.id;
                    const esUsuarioActual = u.id === profile.id;

                    return (
                      <div
                        key={u.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 12px',
                          background: esEzequiel ? '#eff6ff' : '#f8fafc',
                          borderRadius: 8,
                          border: esEzequiel ? '1px solid #93c5fd' : '1px solid #cbd5e1',
                          gap: 8
                        }}
                      >
                        <div style={{ fontSize: 13, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {u.nombre || 'Sin nombre'}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>
                            Actual: <strong>{getDisplayRole(u.rol, u.email)}</strong>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          {esEzequiel && u.rol !== 'admin' && (
                            <button
                              type="button"
                              disabled={estaActualizando}
                              onClick={() => handleChangeUserRole(u, 'admin')}
                              style={{
                                padding: '6px 8px',
                                borderRadius: 6,
                                border: 'none',
                                background: '#2563eb',
                                color: '#fff',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: estaActualizando ? 'not-allowed' : 'pointer'
                              }}
                            >
                              Hacer Admin
                            </button>
                          )}

                          <select
                            value={u.rol || 'vendedor'}
                            disabled={esUsuarioActual || estaActualizando}
                            onChange={e => handleChangeUserRole(u, e.target.value)}
                            style={{
                              padding: '6px 8px',
                              borderRadius: 6,
                              border: '1px solid #94a3b8',
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: esUsuarioActual || estaActualizando ? 'not-allowed' : 'pointer',
                              background: '#fff'
                            }}
                          >
                            <option value="vendedor">Vendedor</option>
                            <option value="stock_manager">Gestor de Stock</option>
                            <option value="admin">Administrador/a</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {esStockManagerOAdmin && (
          <div style={{ background: '#fff', padding: 18, borderRadius: 10, marginBottom: 24, border: '1px solid #e2e8f0' }}>
            <h3 style={{ marginTop: 0 }}>📦 Cargar Vehículo a Stock Interno</h3>
            <form onSubmit={handleCreateVehicle} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
              <input placeholder="Nro. Referencia" value={newCar.ref_no} onChange={e => setNewCar({...newCar, ref_no: e.target.value})} style={{ padding: 8 }} />
              <input placeholder="Chasis / VIN" value={newCar.vin_chasis} onChange={e => setNewCar({...newCar, vin_chasis: e.target.value})} required style={{ padding: 8 }} />
              <input placeholder="Marca" value={newCar.marca} onChange={e => setNewCar({...newCar, marca: e.target.value})} required style={{ padding: 8 }} />
              <input placeholder="Modelo" value={newCar.modelo} onChange={e => setNewCar({...newCar, modelo: e.target.value})} required style={{ padding: 8 }} />
              <input type="number" placeholder="Año" value={newCar.anio} onChange={e => setNewCar({...newCar, anio: e.target.value})} required style={{ padding: 8 }} />
              <input placeholder="Color" value={newCar.color} onChange={e => setNewCar({...newCar, color: e.target.value})} required style={{ padding: 8 }} />
              <input type="number" placeholder="Precio ($)" value={newCar.precio} onChange={e => setNewCar({...newCar, precio: e.target.value})} required style={{ padding: 8 }} />
              <input placeholder="URL de la Foto (Link)" value={newCar.imagen_url} onChange={e => setNewCar({...newCar, imagen_url: e.target.value})} style={{ padding: 8 }} />
              <button type="submit" style={{ background: '#0f172a', color: '#fff', border: 'none', borderRadius: 6, padding: 8, cursor: 'pointer', fontWeight: 600, gridColumn: '1 / -1' }}>+ Guardar Vehículo</button>
            </form>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ margin: 0 }}>
            {vistaActual === 'todos' ? `🚗 STOCK TOTAL (${filteredVehicles.length})` : vistaActual === 'activos' ? `🟢 UNIDADES DISPONIBLES (${filteredVehicles.length})` : vistaActual === 'reservados' ? `🔒 UNIDADES RESERVADAS (${filteredVehicles.length})` : `📁 HISTORIAL DE UNIDADES VENDIDAS (${filteredVehicles.length})`}
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', padding: '4px 8px', borderRadius: 8, border: '1px solid #cbd5e1' }}>
              <span style={{ fontSize: 12, fontWeight: 'bold', color: '#475569' }}>Ordenar:</span>
              <select
                value={orden}
                onChange={e => setOrden(e.target.value)}
                style={{ border: 'none', background: 'transparent', fontSize: 13, fontWeight: 600, cursor: 'pointer', outline: 'none', color: '#0f172a' }}
              >
                <option value="recientes">Más Recientes (Ingreso)</option>
                <option value="precio_asc">Precio: Más barato a más caro</option>
                <option value="precio_desc">Precio: Más caro a más barato</option>
                <option value="anio_desc">Año: Más nuevo (Reciente)</option>
                <option value="anio_asc">Año: Más antiguo</option>
              </select>
            </div>

            <div style={{ display: 'flex', background: '#e2e8f0', padding: 4, borderRadius: 8, gap: 4 }}>
              <button
                onClick={() => setVistaActual('todos')}
                style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: vistaActual === 'todos' ? '#0f172a' : 'transparent', color: vistaActual === 'todos' ? '#fff' : '#475569', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
              >
                📦 Todos (Stock Total)
              </button>
              <button
                onClick={() => setVistaActual('activos')}
                style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: vistaActual === 'activos' ? '#16a34a' : 'transparent', color: vistaActual === 'activos' ? '#fff' : '#475569', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
              >
                🟢 Disponibles / Stock
              </button>
              <button
                onClick={() => setVistaActual('reservados')}
                style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: vistaActual === 'reservados' ? '#d97706' : 'transparent', color: vistaActual === 'reservados' ? '#fff' : '#475569', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
              >
                🔒 Reservados
              </button>
              {profile.rol === 'admin' && (
                <button
                  onClick={() => setVistaActual('vendidos')}
                  style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: vistaActual === 'vendidos' ? '#16a34a' : 'transparent', color: vistaActual === 'vendidos' ? '#fff' : '#475569', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
                >
                  📂 Ver Vendidos (Historial)
                </button>
              )}
            </div>
          </div>
        </div>

        <div style={{ background: '#1e293b', padding: 16, borderRadius: 10, marginBottom: 20, border: '1px solid #334155' }}>
          <form onSubmit={handleSearchFilters} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 12 }}>
            <input
              placeholder="Ref (Ej: CF325349, CF325353)"
              value={filters.refNo}
              onChange={e => setFilters({...filters, refNo: e.target.value})}
              style={{ padding: 8, borderRadius: 6, border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
            />
            <input
              placeholder="Chasis / VIN"
              value={filters.chasis}
              onChange={e => setFilters({...filters, chasis: e.target.value})}
              style={{ padding: 8, borderRadius: 6, border: '1px solid #475569', background: '#0f172a', color: '#fff' }}
            />

            <MultiSelectFilterDropdown
              label="Marcas"
              emptyText="Marca (múltiple)"
              options={opcionesMarca}
              selectedValues={filters.marcas}
              onChange={val => {
                const nextFilters = { ...filters, marcas: val };
                aplicarFiltrosLocales(vehicles, reservations, vistaActual, nextFilters, orden);
                setFilters(nextFilters);
              }}
              isOpen={openDropdown === 'marca'}
              onToggleOpen={open => setOpenDropdown(open ? 'marca' : null)}
            />

            <MultiSelectFilterDropdown
              label="Modelos"
              emptyText="Modelo (múltiple)"
              options={opcionesModelo}
              selectedValues={filters.modelos}
              onChange={val => {
                const nextFilters = { ...filters, modelos: val };
                aplicarFiltrosLocales(vehicles, reservations, vistaActual, nextFilters, orden);
                setFilters(nextFilters);
              }}
              isOpen={openDropdown === 'modelo'}
              onToggleOpen={open => setOpenDropdown(open ? 'modelo' : null)}
            />

            <MultiSelectFilterDropdown
              label="Años"
              emptyText="Año (múltiple)"
              options={opcionesAnio}
              selectedValues={filters.anios}
              onChange={val => {
                const nextFilters = { ...filters, anios: val };
                aplicarFiltrosLocales(vehicles, reservations, vistaActual, nextFilters, orden);
                setFilters(nextFilters);
              }}
              isOpen={openDropdown === 'anio'}
              onToggleOpen={open => setOpenDropdown(open ? 'anio' : null)}
            />

            <select
              value={filters.vendedorId}
              onChange={e => setFilters({...filters, vendedorId: e.target.value})}
              style={{ padding: 8, borderRadius: 6, border: '1px solid #475569', background: '#0f172a', color: '#fff', cursor: 'pointer' }}
            >
              <option value="">👤 Todos los Vendedores</option>
              {allProfiles.map(p => (
                <option key={p.id} value={p.id}>{p.nombre || p.email}</option>
              ))}
            </select>
          </form>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, borderTop: '1px solid #334155', paddingTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleSelectAll}
                style={{ background: '#334155', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
              >
                {selectedVehicleIds.length === filteredVehicles.length && filteredVehicles.length > 0 ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
              </button>
              <span style={{ color: '#94a3b8', fontSize: 13 }}>
                {selectedVehicleIds.length} seleccionados
              </span>

              {selectedVehicleIds.length > 0 && profile.rol !== 'stock_manager' && vistaActual !== 'vendidos' && (
                <button
                  type="button"
                  onClick={() => setShowMasiveReserveModal(true)}
                  style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}
                >
                  📌 Reservar Seleccionadas ({selectedVehicleIds.length})
                </button>
              )}

              {esAdmin && selectedVehicleIds.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowMasiveExtendModal(true)}
                    style={{ background: '#d97706', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}
                  >
                    📅 Extender Seleccionadas ({selectedVehicleIds.length})
                  </button>

                  <button
                    type="button"
                    onClick={handleMasiveDelete}
                    style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}
                  >
                    🗑 Eliminar Seleccionadas ({selectedVehicleIds.length})
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={exportarAExcel}
                style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
              >
                📊 Descargar Excel ({selectedVehicleIds.length > 0 ? selectedVehicleIds.length : 'Todos'})
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{ background: '#475569', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleSearchFilters}
                style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
              >
                BUSCAR
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {filteredVehicles.map(car => {
            const activeRes = reservations.find(r => {
              if (r.vehicle_id !== car.id) return false;
              if (!['activa', 'revision_pago', 'extendida'].includes(r.estado)) return false;
              if (new Date(r.fecha_limite) <= currentTime) return false;
              return true;
            });

            const isSelected = selectedVehicleIds.includes(car.id);
            const isExtending = extendingResId === (activeRes ? activeRes.id : null);
            const estaReservado = Boolean(activeRes);

            const huboBaja = car.precio_anterior && Number(car.precio) < Number(car.precio_anterior);
            const ahorro = huboBaja ? Number(car.precio_anterior) - Number(car.precio) : 0;

            const ultimaReservaCaida = reservations.find(
              r => r.vehicle_id === car.id &&
                   r.vendedor_id === profile.id &&
                   ['vencida', 'cancelada', 'cancelada_por_admin'].includes(r.estado)
            );

            let estaPenalizadoEnUnidad = false;
            if (profile.rol !== 'admin' && ultimaReservaCaida) {
              const fechaCaida = new Date(ultimaReservaCaida.fecha_limite || ultimaReservaCaida.fecha_inicio);
              const msTranscurridos = currentTime - fechaCaida;
              const ms24Horas = 24 * 3600 * 1000;
              if (msTranscurridos < ms24Horas) {
                estaPenalizadoEnUnidad = true;
              }
            }

            const draftCreatorId = activeRes
              ? (reassignDrafts[activeRes.id] ?? activeRes.vendedor_id ?? '')
              : '';
            const isReassigningThis = activeRes && reassigningResId === activeRes.id;

            return (
              <div key={car.id} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', border: isSelected ? '2px solid #2563eb' : '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', position: 'relative' }}>

                {huboBaja && (
                  <span style={{ position: 'absolute', top: 10, right: 10, zIndex: 10, background: '#ef4444', color: '#fff', fontSize: 11, fontWeight: 'bold', padding: '4px 8px', borderRadius: 6, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                    ¡Bajó ${ahorro.toLocaleString()}! 📉
                  </span>
                )}

                <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 10, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectVehicle(car.id)}
                    style={{ width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <span style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>Seleccionar</span>
                </div>

                {car.imagen_url ? (
                  <img src={car.imagen_url} alt={car.modelo} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: 120, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 13 }}>Sin Fotografía</div>
                )}

                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                      <span>Ref: <strong>{car.ref_no || 'N/D'}</strong></span>
                      <strong style={{ color: car.estado === 'vendido' ? '#16a34a' : (estaReservado ? '#d97706' : '#16a34a') }}>
                        {estaReservado ? 'RESERVADA' : 'DISPONIBLE'}
                      </strong>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
                      <span>VIN: {car.vin_chasis}</span>
                    </div>
                    <h4 style={{ margin: '6px 0' }}>{car.marca} {car.modelo} ({car.anio})</h4>

                    <div style={{ margin: '0 0 6px', fontSize: 14 }}>
                      Color: {car.color} —{' '}
                      {huboBaja && (
                        <span style={{ textDecoration: 'line-through', color: '#94a3b8', marginRight: 6, fontSize: 13 }}>
                          ${Number(car.precio_anterior).toLocaleString()}
                        </span>
                      )}
                      <strong style={{ color: huboBaja ? '#16a34a' : '#0f172a' }}>
                        ${Number(car.precio).toLocaleString()}
                      </strong>
                    </div>

                    {esAdmin && (
                      <div style={{ fontSize: 12, color: '#2563eb', fontWeight: 'bold', marginBottom: 10, background: '#eff6ff', padding: '4px 8px', borderRadius: 4, display: 'inline-block' }}>
                        {calcularDiasEnStock(car.creado_el)}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedCarDetail(car)}
                    style={{ width: '100%', padding: 8, marginBottom: 8, background: '#475569', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
                  >
                    🔍 Ver Detalles
                  </button>

                  {esStockManagerOAdmin && (
                    <button
                      onClick={() => setEditingCar(car)}
                      style={{ width: '100%', padding: 8, marginBottom: 12, background: '#d97706', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
                    >
                      ✏️ Editar Unidad
                    </button>
                  )}

                  {activeRes && (activeRes.vendedor_id === profile.id || esAdmin) && (
                    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: 10, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
                      <div><strong>Vendedor/a:</strong> {activeRes.profiles?.nombre || allProfiles.find(p => p.id === activeRes.vendedor_id)?.nombre || 'N/D'}</div>
                      <div><strong>Cliente:</strong> {activeRes.cliente_nombre}</div>
                      <div style={{ color: '#dc2626', fontWeight: 700, marginTop: 4, marginBottom: 6 }}>⏱ {formatTimeRemaining(activeRes.fecha_limite)}</div>

                      {esSuperAdminGerardo && (
                        <div style={{ background: '#fef9c3', border: '1px dashed #eab308', padding: 8, borderRadius: 6, marginBottom: 8 }}>
                          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#854d0e', marginBottom: 4 }}>
                            👑 Creador de Reserva / Factura (Superadmin):
                          </label>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <select
                              value={draftCreatorId}
                              disabled={isReassigningThis}
                              onChange={e =>
                                setReassignDrafts(prev => ({
                                  ...prev,
                                  [activeRes.id]: e.target.value
                                }))
                              }
                              style={{ flex: 1, padding: '5px 6px', fontSize: 12, borderRadius: 4, border: '1px solid #ca8a04', background: '#fff' }}
                            >
                              {allProfiles.map(p => (
                                <option key={p.id} value={p.id}>
                                  {p.nombre || p.email}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={isReassigningThis || !draftCreatorId || draftCreatorId === activeRes.vendedor_id}
                              onClick={() => handleReassignReservationCreator(activeRes, draftCreatorId)}
                              style={{
                                padding: '5px 8px',
                                fontSize: 11,
                                fontWeight: 700,
                                borderRadius: 4,
                                border: 'none',
                                background: '#1d4ed8',
                                color: '#fff',
                                cursor: isReassigningThis || !draftCreatorId || draftCreatorId === activeRes.vendedor_id ? 'not-allowed' : 'pointer',
                                opacity: isReassigningThis || !draftCreatorId || draftCreatorId === activeRes.vendedor_id ? 0.55 : 1
                              }}
                            >
                              {isReassigningThis ? '...' : 'Asignar'}
                            </button>
                          </div>
                        </div>
                      )}

                      {esAdmin && (
                        <div>
                          {!isExtending ? (
                            <button
                              onClick={() => {
                                setExtendingResId(activeRes.id);
                                const d = new Date(activeRes.fecha_limite);
                                setNuevaFechaExt(d.toISOString().slice(0, 16));
                              }}
                              style={{ width: '100%', padding: 6, background: '#d97706', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 'bold', marginBottom: 6 }}
                            >
                              📅 Extender Reserva (Calendario)
                            </button>
                          ) : (
                            <div style={{ background: '#fef3c7', padding: 8, borderRadius: 6, border: '1px solid #f59e0b', marginBottom: 6 }}>
                              <label style={{ fontSize: 11, fontWeight: 'bold', display: 'block', marginBottom: 4 }}>Nueva Fecha y Hora:</label>
                              <input
                                type="datetime-local"
                                value={nuevaFechaExt}
                                onChange={e => setNuevaFechaExt(e.target.value)}
                                style={{ width: '100%', padding: 6, fontSize: 12, marginBottom: 6, boxSizing: 'border-box' }}
                              />
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button
                                  onClick={() => setExtendingResId(null)}
                                  style={{ flex: 1, padding: 4, background: '#64748b', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 11 }}
                                >
                                  Cancelar
                                </button>
                                <button
                                  onClick={() => handleSaveExtendedDate(activeRes.id)}
                                  style={{ flex: 1, padding: 4, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 11, fontWeight: 'bold' }}
                                >
                                  Guardar
                                </button>
                              </div>
                            </div>
                          )}

                          <button
                            onClick={() => handleAdminCancelReservation(activeRes.id, car.id)}
                            style={{ width: '100%', padding: 6, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' }}
                          >
                            ❌ Dar de Baja Reserva (Admin)
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    {vistaActual !== 'vendidos' && (
                      <>
                        {esAdmin && !car.publicado_para_venta && (
                          <button onClick={() => handlePublishVehicle(car.id)} style={{ width: '100%', padding: 10, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', marginBottom: 8 }}>🚀 Habilitar Venta</button>
                        )}

                        {estaReservado ? (
                          <button
                            disabled
                            style={{ width: '100%', padding: 10, background: '#cbd5e1', color: '#475569', border: 'none', borderRadius: 6, cursor: 'not-allowed', marginBottom: 8, fontWeight: 'bold' }}
                          >
                            🔒 UNIDAD RESERVADA
                          </button>
                        ) : (
                          car.publicado_para_venta && profile.rol !== 'stock_manager' && (
                            <button
                              onClick={() => setSelectedCar(car)}
                              disabled={estaPenalizadoEnUnidad}
                              style={{
                                width: '100%',
                                padding: 10,
                                background: estaPenalizadoEnUnidad ? '#94a3b8' : '#0f172a',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 6,
                                cursor: estaPenalizadoEnUnidad ? 'not-allowed' : 'pointer',
                                marginBottom: 8
                              }}
                            >
                              {estaPenalizadoEnUnidad
                                ? '🚫 Penalizado (24h en esta unidad)'
                                : '📌 Reservar'}
                            </button>
                          )
                        )}

                        {activeRes && (activeRes.vendedor_id === profile.id || esAdmin) && (
                          <button onClick={() => setSelectedReservation(activeRes)} style={{ width: '100%', padding: 10, background: '#d97706', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', marginBottom: 6 }}>📎 Subir Transferencia</button>
                        )}

                        {activeRes && activeRes.vendedor_id === profile.id && (
                          <button onClick={() => handleCancelMyReservation(activeRes.id, car.id)} style={{ width: '100%', padding: 8, background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, marginBottom: 6 }}>❌ Anular Reserva</button>
                        )}
                      </>
                    )}

                    {esAdmin && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 4, flexDirection: 'column' }}>
                        {!estaReservado && car.estado !== 'vendido' && (
                          <button
                            type="button"
                            onClick={() => abrirModalLevantarReserva(car)}
                            style={{ width: '100%', padding: 8, background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 700 }}
                          >
                            🔼 Levantar Reserva Caída
                          </button>
                        )}

                        <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                          {car.estado === 'vendido' ? (
                            <button onClick={() => handleReleaseOrSell(car.id, 'disponible')} style={{ width: '100%', padding: 8, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Volver a Stock</button>
                          ) : (
                            <>
                              {car.estado !== 'disponible' && (
                                <button onClick={() => handleReleaseOrSell(car.id, 'disponible')} style={{ width: '100%', padding: 8, background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold' }}>🔓 Liberar Unidad</button>
                              )}
                              <button onClick={() => handleReleaseOrSell(car.id, 'vendido')} style={{ width: '100%', padding: 8, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Vendido</button>
                            </>
                          )}
                        </div>
                        <button onClick={() => handleDeleteVehicle(car.id)} style={{ width: '100%', padding: 8, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>🗑 Eliminar Unidad</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {liftingCar && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
            <form onSubmit={handleLiftReservation} style={{ background: '#fff', padding: 24, borderRadius: 12, width: '100%', maxWidth: 400 }}>
              <h3 style={{ marginTop: 0, marginBottom: 6 }}>🔼 Levantar Reserva Caída</h3>
              <p style={{ fontSize: 12, color: '#64748b', marginTop: 0, marginBottom: 14 }}>
                {liftingCar.car.marca} {liftingCar.car.modelo} — Ref: <strong>{liftingCar.car.ref_no || 'N/D'}</strong>
              </p>

              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Vendedor / Creador:</label>
              <select
                value={liftVendedorId}
                onChange={e => setLiftVendedorId(e.target.value)}
                style={{ width: '100%', padding: 8, marginBottom: 10, boxSizing: 'border-box' }}
              >
                {allProfiles.map(p => (
                  <option key={p.id} value={p.id}>{p.nombre || p.email}</option>
                ))}
              </select>

              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Cliente:</label>
              <input
                placeholder="Nombre del Cliente"
                value={liftClienteNombre}
                onChange={e => setLiftClienteNombre(e.target.value)}
                required
                style={{ width: '100%', padding: 8, marginBottom: 10, boxSizing: 'border-box' }}
              />

              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>CI / RUC:</label>
              <input
                placeholder="CI / RUC del Cliente"
                value={liftClienteDoc}
                onChange={e => setLiftClienteDoc(e.target.value)}
                required
                style={{ width: '100%', padding: 8, marginBottom: 10, boxSizing: 'border-box' }}
              />

              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Nueva Fecha y Hora Límite:</label>
              <input
                type="datetime-local"
                value={liftFechaLimite}
                onChange={e => setLiftFechaLimite(e.target.value)}
                required
                style={{ width: '100%', padding: 8, marginBottom: 16, boxSizing: 'border-box' }}
              />

              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setLiftingCar(null)} style={{ flex: 1, padding: 10, background: '#64748b', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                  Cancelar
                </button>
                <button type="submit" style={{ flex: 1, padding: 10, background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 700 }}>
                  Levantar Reserva
                </button>
              </div>
            </form>
          </div>
        )}

        {showMasiveReserveModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
            <form onSubmit={handleMasiveReserve} style={{ background: '#fff', padding: 24, borderRadius: 12, width: '100%', maxWidth: 400 }}>
              <h3 style={{ marginTop: 0, marginBottom: 8 }}>📌 Reserva Masiva de Unidades</h3>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 14 }}>
                Se reservarán las unidades disponibles entre las <strong>{selectedVehicleIds.length}</strong> seleccionadas.
              </p>
              <input placeholder="Nombre del Cliente" value={masiveClienteNombre} onChange={e => setMasiveClienteNombre(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <input placeholder="CI / RUC del Cliente" value={masiveClienteDoc} onChange={e => setMasiveClienteDoc(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <select value={masiveHorasReserva} onChange={e => setMasiveHorasReserva(Number(e.target.value))} style={{ width: '100%', padding: 8, marginBottom: 14, boxSizing: 'border-box' }}>
                <option value={24}>24 Horas de Reserva</option>
                <option value={48}>48 Horas de Reserva</option>
                <option value={72}>72 Horas de Reserva</option>
              </select>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setShowMasiveReserveModal(false)} style={{ flex: 1, padding: 10, cursor: 'pointer', background: '#64748b', color: '#fff', border: 'none', borderRadius: 6 }}>Cancelar</button>
                <button type="submit" style={{ flex: 1, padding: 10, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>Confirmar Reserva</button>
              </div>
            </form>
          </div>
        )}

        {showMasiveExtendModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
            <div style={{ background: '#fff', padding: 24, borderRadius: 12, width: '100%', maxWidth: 400 }}>
              <h3 style={{ marginTop: 0, marginBottom: 12 }}>📅 Extensión Masiva de Reservas</h3>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
                Se aplicará la nueva fecha y hora límite a las <strong>{selectedVehicleIds.length}</strong> unidades seleccionadas.
              </p>
              <label style={{ fontSize: 12, fontWeight: 'bold', display: 'block', marginBottom: 6 }}>Nueva Fecha y Hora Límite:</label>
              <input
                type="datetime-local"
                value={masiveFechaExt}
                onChange={e => setMasiveFechaExt(e.target.value)}
                style={{ width: '100%', padding: 8, fontSize: 13, marginBottom: 16, boxSizing: 'border-box' }}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setShowMasiveExtendModal(false)} style={{ flex: 1, padding: 10, cursor: 'pointer', background: '#64748b', color: '#fff', border: 'none', borderRadius: 6 }}>Cancelar</button>
                <button type="button" onClick={handleMasiveExtend} style={{ flex: 1, padding: 10, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>Aplicar a Todas</button>
              </div>
            </div>
          </div>
        )}

        {editingCar && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
            <form onSubmit={handleUpdateVehicle} style={{ background: '#fff', padding: 24, borderRadius: 12, width: '100%', maxWidth: 400 }}>
              <h3 style={{ marginTop: 0, marginBottom: 16 }}>✏️ Editar Vehículo</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Nro. Referencia:</label>
                <input value={editingCar.ref_no || ''} onChange={e => setEditingCar({...editingCar, ref_no: e.target.value})} style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Chasis / VIN:</label>
                <input value={editingCar.vin_chasis || ''} onChange={e => setEditingCar({...editingCar, vin_chasis: e.target.value})} required style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Marca:</label>
                <input value={editingCar.marca || ''} onChange={e => setEditingCar({...editingCar, marca: e.target.value})} required style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Modelo:</label>
                <input value={editingCar.modelo || ''} onChange={e => setEditingCar({...editingCar, modelo: e.target.value})} required style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Año:</label>
                <input type="number" value={editingCar.anio || ''} onChange={e => setEditingCar({...editingCar, anio: e.target.value})} required style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Color:</label>
                <input value={editingCar.color || ''} onChange={e => setEditingCar({...editingCar, color: e.target.value})} required style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>Precio ($):</label>
                <input type="number" value={editingCar.precio || ''} onChange={e => setEditingCar({...editingCar, precio: e.target.value})} required style={{ padding: 8 }} />

                <label style={{ fontSize: 12, fontWeight: 'bold' }}>URL de la Foto (Link):</label>
                <input value={editingCar.imagen_url || ''} onChange={e => setEditingCar({...editingCar, imagen_url: e.target.value})} style={{ padding: 8 }} />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button type="button" onClick={() => setEditingCar(null)} style={{ flex: 1, padding: 10, cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ flex: 1, padding: 10, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>Guardar Cambios</button>
              </div>
            </form>
          </div>
        )}

        {selectedCarDetail && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
            <div style={{ background: '#fff', padding: 24, borderRadius: 12, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0 }}>{selectedCarDetail.marca} {selectedCarDetail.modelo} ({selectedCarDetail.anio})</h3>
                <button onClick={() => setSelectedCarDetail(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
              </div>

              {selectedCarDetail.imagen_url ? (
                <img src={selectedCarDetail.imagen_url} alt={selectedCarDetail.modelo} style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 8, marginBottom: 14 }} />
              ) : (
                <div style={{ width: '100%', height: 140, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 13, borderRadius: 8, marginBottom: 14 }}>Sin Fotografía</div>
              )}

              <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div><strong>Nro. Referencia:</strong> {selectedCarDetail.ref_no || 'N/D'}</div>
                <div><strong>VIN / Chasis:</strong> {selectedCarDetail.vin_chasis}</div>
                <div><strong>Color:</strong> {selectedCarDetail.color}</div>
                <div><strong>Precio Actual:</strong> ${Number(selectedCarDetail.precio).toLocaleString()}</div>
                <div style={{ gridColumn: '1 / -1' }}><strong>Estado Actual:</strong> {selectedCarDetail.estado.toUpperCase().replaceAll('_', ' ')}</div>
                {esAdmin && (
                  <div style={{ gridColumn: '1 / -1' }}><strong>Tiempo en Stock:</strong> {calcularDiasEnStock(selectedCarDetail.creado_el)}</div>
                )}
              </div>

              {esAdmin && (
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ margin: '0 0 8px', borderBottom: '2px solid #e2e8f0', paddingBottom: 4 }}>📉 Historial de Cambios de Precio (Solo Admins)</h4>
                  {historialPrecios.filter(h => h.vehiculo_id === selectedCarDetail.id).length === 0 ? (
                    <p style={{ fontSize: 13, color: '#64748b' }}>Este vehículo no registra cambios de precio previos.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {historialPrecios.filter(h => h.vehiculo_id === selectedCarDetail.id).map(hist => (
                        <div key={hist.id} style={{ background: '#fef2f2', padding: 10, borderRadius: 6, border: '1px solid #fecaca', fontSize: 13 }}>
                          <div><strong>Precio anterior:</strong> <span style={{ textDecoration: 'line-through' }}>${hist.precio_anterior.toLocaleString()}</span> ➔ <strong>Nuevo:</strong> <span style={{ color: '#16a34a' }}>${hist.precio_nuevo.toLocaleString()}</span></div>
                          <div style={{ color: '#dc2626', fontWeight: 'bold', marginTop: 2 }}>Descuento / Baja: -${hist.diferencia.toLocaleString()}</div>
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Modificado por: {hist.profiles?.nombre || 'Administrador'} el {new Date(hist.fecha).toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {esAdmin && (
                <div>
                  <h4 style={{ margin: '0 0 8px', borderBottom: '2px solid #e2e8f0', paddingBottom: 4 }}>📋 Historial de Reservas</h4>
                  {reservations.filter(r => r.vehicle_id === selectedCarDetail.id).length === 0 ? (
                    <p style={{ fontSize: 13, color: '#64748b' }}>Este vehículo no registra reservas anteriores.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {reservations.filter(r => r.vehicle_id === selectedCarDetail.id).map(hist => {
                        let textoFechaLimite = '';
                        const fechaLimiteObj = new Date(hist.fecha_limite);
                        if (['vencida', 'cancelada', 'cancelada_por_admin'].includes(hist.estado)) {
                          textoFechaLimite = `Cayó / Venció el: ${fechaLimiteObj.toLocaleString()}`;
                        } else {
                          textoFechaLimite = `Vence el: ${fechaLimiteObj.toLocaleString()}`;
                        }

                        const esReservaVigente = ['activa', 'revision_pago', 'extendida'].includes(hist.estado) && new Date(hist.fecha_limite) > currentTime;
                        const draftHistId = reassignDrafts[hist.id] ?? hist.vendedor_id ?? '';

                        return (
                          <div key={hist.id} style={{ background: '#f1f5f9', padding: 10, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}>
                            <div><strong>Vendedor/a:</strong> {hist.profiles?.nombre || allProfiles.find(p => p.id === hist.vendedor_id)?.nombre || 'N/D'} ({hist.profiles?.email || 'N/D'})</div>
                            <div><strong>Cliente:</strong> {hist.cliente_nombre} (CI/RUC: {hist.cliente_doc})</div>
                            <div><strong>Estado de Reserva:</strong> <span style={{ color: hist.estado === 'vencida' ? '#dc2626' : '#16a34a', fontWeight: 'bold' }}>{hist.estado.toUpperCase()}</span></div>
                            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>Iniciado el: {new Date(hist.fecha_inicio).toLocaleString()}</div>
                            <div style={{ fontSize: 11, color: '#b91c1c', marginTop: 2, fontWeight: 'bold' }}>{textoFechaLimite}</div>

                            {esSuperAdminGerardo && esReservaVigente && (
                              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #cbd5e1', display: 'flex', gap: 6, alignItems: 'center' }}>
                                <span style={{ fontSize: 11, fontWeight: 700, color: '#1e293b' }}>Creador:</span>
                                <select
                                  value={draftHistId}
                                  disabled={reassigningResId === hist.id}
                                  onChange={e => setReassignDrafts(prev => ({ ...prev, [hist.id]: e.target.value }))}
                                  style={{ flex: 1, padding: '4px 6px', fontSize: 12, borderRadius: 4, border: '1px solid #94a3b8', background: '#fff' }}
                                >
                                  {allProfiles.map(p => (
                                    <option key={p.id} value={p.id}>{p.nombre || p.email}</option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  disabled={reassigningResId === hist.id || !draftHistId || draftHistId === hist.vendedor_id}
                                  onClick={() => handleReassignReservationCreator(hist, draftHistId)}
                                  style={{
                                    padding: '4px 8px',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    borderRadius: 4,
                                    border: 'none',
                                    background: '#1d4ed8',
                                    color: '#fff',
                                    cursor: reassigningResId === hist.id || !draftHistId || draftHistId === hist.vendedor_id ? 'not-allowed' : 'pointer',
                                    opacity: reassigningResId === hist.id || !draftHistId || draftHistId === hist.vendedor_id ? 0.55 : 1
                                  }}
                                >
                                  {reassigningResId === hist.id ? '...' : 'Cambiar'}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <button onClick={() => setSelectedCarDetail(null)} style={{ width: '100%', marginTop: 20, padding: 10, background: '#0f172a', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>Cerrar</button>
            </div>
          </div>
        )}

        {selectedCar && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <form onSubmit={handleCreateReservation} style={{ background: '#fff', padding: 24, borderRadius: 10, width: 340 }}>
              <h3 style={{ marginTop: 0 }}>Reservar {selectedCar.marca} {selectedCar.modelo}</h3>
              <input placeholder="Nombre del Cliente" value={clienteNombre} onChange={e => setClienteNombre(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <input placeholder="CI / RUC del Cliente" value={clienteDoc} onChange={e => setClienteDoc(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <select value={horasReserva} onChange={e => setHorasReserva(Number(e.target.value))} style={{ width: '100%', padding: 8, marginBottom: 14, boxSizing: 'border-box' }}>
                <option value={24}>24 Horas de Reserva</option>
                <option value={48}>48 Horas de Reserva</option>
                <option value={72}>72 Horas de Reserva</option>
              </select>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setSelectedCar(null)} style={{ flex: 1, padding: 8, cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ flex: 1, padding: 8, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Confirmar</button>
              </div>
            </form>
          </div>
        )}

        {selectedReservation && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <form onSubmit={handleUploadReceipt} style={{ background: '#fff', padding: 24, borderRadius: 10, width: 360 }}>
              <h3 style={{ marginTop: 0 }}>Subir Transferencia</h3>
              <input type="number" placeholder="Monto" value={monto} onChange={e => setMonto(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <input placeholder="Banco" value={banco} onChange={e => setBanco(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <input placeholder="Nro. Boleta" value={nroComprobante} onChange={e => setNroComprobante(e.target.value)} required style={{ width: '100%', padding: 8, marginBottom: 8, boxSizing: 'border-box' }} />
              <input type="file" accept=".pdf,image/*" onChange={e => setArchivo(e.target.files[0])} required style={{ marginBottom: 14, width: '100%' }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setSelectedReservation(null)} style={{ flex: 1, padding: 8, cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" disabled={uploading} style={{ flex: 1, padding: 8, background: '#d97706', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>{uploading ? 'Subiendo...' : 'Enviar'}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}