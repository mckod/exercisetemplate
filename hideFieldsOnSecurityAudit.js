/**
 * NATO System Accreditation BPF field visibility helper.
 * Attach NatoSecurityAuditFieldToggle.onLoad to the form's OnLoad event.
 */
(function (global) {
  "use strict";

  var TARGET_FLOW_NAME = "NATO System Accreditation BPF";
  var TARGET_STAGE_NAME = "Security Audit";
  var FIELDS_TO_HIDE = ["dds_authorizingofficial", "dds_accreditationapproval"];

  /**
   * Form onLoad handler.
   * @param {Xrm.Events.EventContext} executionContext
   */
  function handleFormLoad(executionContext) {
    var formContext = executionContext.getFormContext();
    toggleFields(formContext);
    registerStageChange(formContext);
  }

  /**
   * Registers a stage change listener so the visibility updates as the BPF progresses.
   * @param {Xrm.FormContext} formContext
   */
  function registerStageChange(formContext) {
    var process = getProcessManager(formContext);
    if (!process) {
      return;
    }

    process.addOnStageChange(function (stageContext) {
      var contextForm = stageContext.getFormContext();
      toggleFields(contextForm);
    });
  }

  /**
   * Determines whether the target stage in the target BPF is active and toggles visibility accordingly.
   * @param {Xrm.FormContext} formContext
   */
  function toggleFields(formContext) {
    var shouldHide = isTargetStageActive(formContext);
    setFieldsVisible(formContext, !shouldHide);
  }

  /**
   * Checks if the current active or selected stage matches the target stage within the target BPF.
   * @param {Xrm.FormContext} formContext
   * @returns {boolean}
   */
  function isTargetStageActive(formContext) {
    var process = getProcessManager(formContext);
    if (!process) {
      return false;
    }

    var activeProcess = process.getActiveProcess();
    if (!activeProcess || activeProcess.getName() !== TARGET_FLOW_NAME) {
      return false;
    }

    var currentStage = process.getSelectedStage() || process.getActiveStage();
    if (!currentStage) {
      return false;
    }

    return currentStage.getName() === TARGET_STAGE_NAME;
  }

  /**
   * Safely retrieves the process manager object.
   * @param {Xrm.FormContext} formContext
   * @returns {Xrm.ProcessFlow.ProcessManager|null}
   */
  function getProcessManager(formContext) {
    if (!formContext || !formContext.data || !formContext.data.process) {
      return null;
    }
    return formContext.data.process;
  }

  /**
   * Shows or hides the target columns on the form.
   * @param {Xrm.FormContext} formContext
   * @param {boolean} shouldShow
   */
  function setFieldsVisible(formContext, shouldShow) {
    FIELDS_TO_HIDE.forEach(function (field) {
      var control = formContext.getControl(field);
      if (control) {
        control.setVisible(shouldShow);
      }
    });
  }

  global.NatoSecurityAuditFieldToggle = {
    onLoad: handleFormLoad,
  };
})(this);
