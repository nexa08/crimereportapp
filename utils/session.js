// Session.js
const Session = {
    email: null,
    set(user) {
      this.email = user.email;
    },
    getEmail() {
      return this.email;
    },
    clear() {
      this.email = null;
    }
  };
  
  export default Session;
  