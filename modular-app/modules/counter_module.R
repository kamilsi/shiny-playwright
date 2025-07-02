# Counter Module for Shiny - Demonstrates modular testing with Playwright

# Module UI function
counterUI <- function(id, label = "Counter", initial_value = 0, min_val = -100, max_val = 100) {
  ns <- NS(id)
  
  div(class = "counter-module", 
      `data-testid` = paste0("counter-module-", id),
      
      # Module header
      div(class = "module-header",
          h4(label, `data-testid` = paste0("counter-title-", id)),
          span(class = "module-id", paste("ID:", id), `data-testid` = paste0("counter-id-", id))
      ),
      
      # Counter display
      div(class = "counter-display",
          div(class = "counter-value",
              textOutput(ns("counter_value")),
              `data-testid` = paste0("counter-value-", id)
          )
      ),
      
      # Control buttons
      div(class = "counter-controls",
          fluidRow(
            column(3,
                   actionButton(ns("decrement"), 
                               "-", 
                               class = "btn-outline-danger",
                               `data-testid` = paste0("decrement-btn-", id))
            ),
            column(6,
                   numericInput(ns("step_size"),
                               "Step Size:",
                               value = 1,
                               min = 1,
                               max = 10,
                               step = 1),
                   tags$div(`data-testid` = paste0("step-input-", id))
            ),
            column(3,
                   actionButton(ns("increment"), 
                               "+", 
                               class = "btn-outline-success",
                               `data-testid` = paste0("increment-btn-", id))
            )
          )
      ),
      
      # Additional controls
      div(class = "counter-additional",
          fluidRow(
            column(6,
                   actionButton(ns("reset"), 
                               "Reset", 
                               class = "btn-secondary btn-sm",
                               `data-testid` = paste0("reset-btn-", id))
            ),
            column(6,
                   actionButton(ns("double"), 
                               "Double", 
                               class = "btn-info btn-sm",
                               `data-testid` = paste0("double-btn-", id))
            )
          )
      ),
      
      # Status and limits
      div(class = "counter-status",
          textOutput(ns("status_message")),
          `data-testid` = paste0("status-", id)
      ),
      
      # Hidden input for testing communication between modules
      numericInput(ns("hidden_value"), 
                   label = NULL, 
                   value = initial_value,
                   min = min_val,
                   max = max_val),
      tags$style(paste0("#", ns("hidden_value"), " { display: none; }"))
  )
}

# Module server function
counterServer <- function(id, initial_value = 0, min_val = -100, max_val = 100) {
  moduleServer(id, function(input, output, session) {
    
    # Reactive value to store counter state
    counter_value <- reactiveVal(initial_value)
    
    # Counter display output
    output$counter_value <- renderText({
      paste("Current Value:", counter_value())
    })
    
    # Status message output
    output$status_message <- renderText({
      val <- counter_value()
      if (val == min_val) {
        "At minimum value"
      } else if (val == max_val) {
        "At maximum value"
      } else if (val == 0) {
        "At zero"
      } else if (val > 0) {
        paste("Positive:", val)
      } else {
        paste("Negative:", val)
      }
    })
    
    # Increment button
    observeEvent(input$increment, {
      current <- counter_value()
      step <- input$step_size
      new_val <- min(max_val, current + step)
      counter_value(new_val)
      
      # Update hidden input for inter-module communication
      updateNumericInput(session, "hidden_value", value = new_val)
      
      if (new_val == max_val && current < max_val) {
        showNotification(paste("Counter", id, "reached maximum!"), type = "warning")
      }
    })
    
    # Decrement button
    observeEvent(input$decrement, {
      current <- counter_value()
      step <- input$step_size
      new_val <- max(min_val, current - step)
      counter_value(new_val)
      
      # Update hidden input for inter-module communication
      updateNumericInput(session, "hidden_value", value = new_val)
      
      if (new_val == min_val && current > min_val) {
        showNotification(paste("Counter", id, "reached minimum!"), type = "warning")
      }
    })
    
    # Reset button
    observeEvent(input$reset, {
      counter_value(initial_value)
      updateNumericInput(session, "hidden_value", value = initial_value)
      showNotification(paste("Counter", id, "reset to", initial_value), type = "message")
    })
    
    # Double button
    observeEvent(input$double, {
      current <- counter_value()
      new_val <- min(max_val, current * 2)
      counter_value(new_val)
      updateNumericInput(session, "hidden_value", value = new_val)
      
      if (new_val != current * 2) {
        showNotification(paste("Counter", id, "doubled but limited to maximum"), type = "warning")
      } else {
        showNotification(paste("Counter", id, "doubled to", new_val), type = "message")
      }
    })
    
    # Return reactive value for inter-module communication
    return(reactive({
      list(
        value = counter_value(),
        is_at_max = counter_value() == max_val,
        is_at_min = counter_value() == min_val,
        is_positive = counter_value() > 0,
        is_zero = counter_value() == 0
      )
    }))
  })
} 