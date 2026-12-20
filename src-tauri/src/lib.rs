 

//! Native desktop runtime. The executable delegates to this library entry point.

pub(crate) mod app;
pub(crate) mod commands;
pub(crate) mod features;
pub(crate) mod infrastructure;
pub(crate) mod shared;
pub(crate) mod state;

/// Run the Windows desktop application, or handle a native hook CLI invocation.
pub fn run() {
    app::run();
}
