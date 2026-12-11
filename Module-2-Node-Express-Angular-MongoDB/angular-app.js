/**
 * TechFest 2026 - AngularJS Frontend Controller
 * Connects Angular Views (Two-Way Data Binding) -> Express REST APIs -> MongoDB
 */
const app = angular.module('techfestApp', []);

app.controller('PortalController', function ($scope, $http, $timeout) {
  const API_BASE = window.location.port === '5000' ? '/api' : 'http://localhost:5000/api';

  $scope.activeTab = 'register';
  $scope.statusMsg = '';
  $scope.statusType = 'success';

  // Two-way bound models
  $scope.newStudent = {};
  $scope.loginData = {};
  $scope.contact = {};
  $scope.feedback = {};
  $scope.students = [];
  $scope.contacts = [];
  $scope.feedbacks = [];
  $scope.editingStudent = null;

  // Restore JWT session if available
  $scope.token = localStorage.getItem('techfest_jwt') || null;
  try {
    $scope.authUser = JSON.parse(localStorage.getItem('techfest_jwt_user') || 'null');
  } catch {
    $scope.authUser = null;
  }

  function showStatus(msg, type = 'success') {
    $scope.statusMsg = msg;
    $scope.statusType = type;
    $timeout(() => {
      $scope.statusMsg = '';
    }, 4500);
  }

  function authConfig() {
    return $scope.token
      ? { headers: { Authorization: 'Bearer ' + $scope.token } }
      : {};
  }

  $scope.setTab = function (tab) {
    $scope.activeTab = tab;
    $scope.statusMsg = '';
    if (tab === 'crud') $scope.loadStudents();
    if (tab === 'contact') $scope.loadContacts();
    if (tab === 'feedback') $scope.loadFeedbacks();
  };

  // ==========================================
  // JWT AUTHENTICATION
  // ==========================================
  $scope.login = function () {
    if (!$scope.loginData.email || !$scope.loginData.password) {
      showStatus('Enter registered email and password to get JWT.', 'error');
      return;
    }
    $http
      .post(`${API_BASE}/students/login`, $scope.loginData)
      .then((res) => {
        $scope.token = res.data.token;
        $scope.authUser = res.data.user;
        localStorage.setItem('techfest_jwt', res.data.token);
        localStorage.setItem('techfest_jwt_user', JSON.stringify(res.data.user));
        $scope.loginData = {};
        showStatus('Logged in! JWT token active for CRUD operations.', 'success');
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Login failed.', 'error');
      });
  };

  $scope.logout = function () {
    $scope.token = null;
    $scope.authUser = null;
    localStorage.removeItem('techfest_jwt');
    localStorage.removeItem('techfest_jwt_user');
    showStatus('Logged out. JWT cleared.', 'success');
  };

  // ==========================================
  // 1. STUDENT REGISTRATION (POST -> MongoDB)
  // ==========================================
  $scope.registerStudent = function () {
    $http
      .post(`${API_BASE}/students/register`, $scope.newStudent)
      .then((res) => {
        $scope.token = res.data.token;
        $scope.authUser = res.data.data;
        localStorage.setItem('techfest_jwt', res.data.token);
        localStorage.setItem('techfest_jwt_user', JSON.stringify(res.data.data));

        $scope.newStudent = {};
        showStatus('Student registered in MongoDB & JWT issued!', 'success');
        $scope.loadStudents();
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Registration failed. Is the Node server running?', 'error');
      });
  };

  // ==========================================
  // 2. CONTACT FORM (Express + MongoDB)
  // ==========================================
  $scope.loadContacts = function () {
    $http.get(`${API_BASE}/contacts`).then((res) => {
      $scope.contacts = res.data.data || [];
    });
  };

  $scope.submitContact = function () {
    $http
      .post(`${API_BASE}/contacts`, $scope.contact)
      .then(() => {
        $scope.contact = {};
        showStatus('Contact inquiry saved to backend!', 'success');
        $scope.loadContacts();
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Failed to submit contact form.', 'error');
      });
  };

  // ==========================================
  // 3. FEEDBACK MANAGEMENT SYSTEM
  // ==========================================
  $scope.loadFeedbacks = function () {
    $http.get(`${API_BASE}/feedbacks`).then((res) => {
      $scope.feedbacks = res.data.data || [];
    });
  };

  $scope.submitFeedback = function () {
    $http
      .post(`${API_BASE}/feedbacks`, $scope.feedback)
      .then(() => {
        $scope.feedback = {};
        showStatus('Feedback validated and stored in MongoDB!', 'success');
        $scope.loadFeedbacks();
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Failed to submit feedback.', 'error');
      });
  };

  $scope.deleteFeedback = function (id) {
    $http
      .delete(`${API_BASE}/feedbacks/${id}`, authConfig())
      .then(() => {
        showStatus('Feedback deleted.', 'success');
        $scope.loadFeedbacks();
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Login required (JWT) to delete feedback.', 'error');
      });
  };

  // ==========================================
  // 4. CRUD DASHBOARD (View, Update, Delete)
  // ==========================================
  $scope.loadStudents = function () {
    $http
      .get(`${API_BASE}/students`)
      .then((res) => {
        $scope.students = res.data.data || [];
      })
      .catch(() => {
        showStatus('Could not reach Node.js server at ' + API_BASE, 'error');
      });
  };

  $scope.startEdit = function (student) {
    $scope.editingStudent = angular.copy(student);
  };

  $scope.cancelEdit = function () {
    $scope.editingStudent = null;
  };

  $scope.updateStudent = function () {
    if (!$scope.editingStudent) return;
    $http
      .put(`${API_BASE}/students/${$scope.editingStudent._id}`, $scope.editingStudent, authConfig())
      .then(() => {
        $scope.editingStudent = null;
        showStatus('Student record updated in MongoDB!', 'success');
        $scope.loadStudents();
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Login required (JWT) to update records.', 'error');
      });
  };

  $scope.deleteStudent = function (id) {
    if (!confirm('Delete this student record?')) return;
    $http
      .delete(`${API_BASE}/students/${id}`, authConfig())
      .then(() => {
        showStatus('Student record deleted.', 'success');
        $scope.loadStudents();
      })
      .catch((err) => {
        showStatus((err.data && err.data.error) || 'Login required (JWT) to delete records.', 'error');
      });
  };

  // Initial load
  $scope.loadStudents();
});
